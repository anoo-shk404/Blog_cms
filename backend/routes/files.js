const express = require('express');
const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Initialize Google Drive API
let drive;

const initGoogleDrive = () => {
  try {
    const credentialsPath = process.env.GOOGLE_CREDENTIALS_PATH || './credentials.json';
    
    if (!fs.existsSync(credentialsPath)) {
      throw new Error(`Credentials file not found at: ${credentialsPath}`);
    }

    const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
    
    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/drive.readonly']
    });

    drive = google.drive({ version: 'v3', auth });
    console.log('Google Drive API initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Google Drive API:', error.message);
    throw error;
  }
};

// Initialize on module load
initGoogleDrive();

// Helper function to get file download URL
const getFileUrl = (fileId, mimeType) => {
  // For images and videos, use the direct view link
  if (mimeType.startsWith('image/') || mimeType.startsWith('video/')) {
    return `https://drive.google.com/uc?id=${fileId}`;
  }
  // For other files, use the download link
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
};

// Helper function to get file type
const getFileType = (mimeType, name) => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.includes('pdf')) return 'pdf';
  if (mimeType.includes('document') || mimeType.includes('msword') || name.endsWith('.docx')) return 'document';
  return 'other';
};

// Helper function to find folder by name within a parent folder
const findFolderByName = async (parentFolderId, folderName) => {
  try {
    const response = await drive.files.list({
      q: `'${parentFolderId}' in parents and name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name)',
      pageSize: 1
    });

    const folders = response.data.files;
    return folders.length > 0 ? folders[0] : null;
  } catch (error) {
    console.error(`Error finding folder ${folderName}:`, error);
    throw error;
  }
};

// Function to get files only from a specific folder (non-recursive)
const getFilesFromSpecificFolder = async (folderId, folderName = 'Folder') => {
  try {
    const response = await drive.files.list({
      q: `'${folderId}' in parents and mimeType!='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name, mimeType, parents)',
      pageSize: 1000
    });

    const files = response.data.files;
    const result = [];

    for (const file of files) {
      const fileInfo = {
        name: file.name,
        url: getFileUrl(file.id, file.mimeType),
        type: getFileType(file.mimeType, file.name),
        mimeType: file.mimeType,
        id: file.id,
        folder: folderName
      };
      result.push(fileInfo);
    }

    return result;
  } catch (error) {
    console.error(`Error fetching files from folder ${folderName}:`, error);
    throw error;
  }
};

// Recursive function to get all files from folder and subfolders
const getAllFilesFromFolder = async (folderId, folderName = 'Root') => {
  try {
    const response = await drive.files.list({
      q: `'${folderId}' in parents and trashed=false`,
      fields: 'files(id, name, mimeType, parents)',
      pageSize: 1000
    });

    const files = response.data.files;
    let result = {};

    for (const file of files) {
      if (file.mimeType === 'application/vnd.google-apps.folder') {
        // If it's a folder, recursively get files from it
        const subfolderFiles = await getAllFilesFromFolder(file.id, file.name);
        result = { ...result, ...subfolderFiles };
      } else {
        // If it's a file, add it to the appropriate category
        const fileInfo = {
          name: file.name,
          urls: getFileUrls(file.id, file.mimeType),
          type: getFileType(file.mimeType, file.name),
          mimeType: file.mimeType,
          id: file.id
        };

        if (!result[folderName]) {
          result[folderName] = [];
        }
        result[folderName].push(fileInfo);
      }
    }

    return result;
  } catch (error) {
    console.error(`Error fetching files from folder ${folderName}:`, error);
    throw error;
  }
};

// GET /api/files - Fetch all files from Google Drive folder (existing functionality)
router.get('/files', async (req, res) => {
  try {
    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    
    if (!folderId) {
      return res.status(400).json({ 
        error: 'GOOGLE_DRIVE_FOLDER_ID not configured in environment variables' 
      });
    }

    console.log('Fetching files from Google Drive folder:', folderId);
    
    const files = await getAllFilesFromFolder(folderId);
    
    console.log('Files fetched successfully:', Object.keys(files));
    res.json(files);
    
  } catch (error) {
    console.error('Error fetching files:', error);
    res.status(500).json({ 
      error: 'Failed to fetch files from Google Drive',
      details: error.message 
    });
  }
});

// GET /api/files/:folderName/:subfolderName - Fetch files from a specific subfolder within a folder
router.get('/files/:folderName/:subfolderName', async (req, res) => {
  try {
    const { folderName, subfolderName } = req.params;
    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    
    // Decode URL-encoded folder names (e.g., "guest%20lectures" -> "guest lectures")
    const decodedFolderName = decodeURIComponent(folderName);
    const decodedSubfolderName = decodeURIComponent(subfolderName);
    
    if (!rootFolderId) {
      return res.status(400).json({ 
        error: 'GOOGLE_DRIVE_FOLDER_ID not configured in environment variables' 
      });
    }

    console.log(`Looking for folder: ${decodedFolderName} in root folder: ${rootFolderId}`);
    
    // Find the parent folder first
    const parentFolder = await findFolderByName(rootFolderId, decodedFolderName);
    
    if (!parentFolder) {
      return res.status(404).json({ 
        error: `Parent folder '${decodedFolderName}' not found in the root directory`,
        message: `Make sure the folder '${decodedFolderName}' exists in your Google Drive root folder`
      });
    }

    console.log(`Found parent folder: ${parentFolder.name} with ID: ${parentFolder.id}`);
    console.log(`Looking for subfolder: ${decodedSubfolderName} in parent folder: ${parentFolder.id}`);
    
    // Find the subfolder within the parent folder
    const targetSubfolder = await findFolderByName(parentFolder.id, decodedSubfolderName);
    
    if (!targetSubfolder) {
      return res.status(404).json({ 
        error: `Subfolder '${decodedSubfolderName}' not found in folder '${decodedFolderName}'`,
        message: `Make sure the subfolder '${decodedSubfolderName}' exists within the '${decodedFolderName}' folder`
      });
    }

    console.log(`Found subfolder: ${targetSubfolder.name} with ID: ${targetSubfolder.id}`);
    
    // Get files from the specific subfolder
    const files = await getFilesFromSpecificFolder(targetSubfolder.id, decodedSubfolderName);
    
    console.log(`Files fetched successfully from ${decodedFolderName}/${decodedSubfolderName}:`, files.length);
    res.json({
      parentFolder: decodedFolderName,
      subfolder: decodedSubfolderName,
      path: `${decodedFolderName}/${decodedSubfolderName}`,
      count: files.length,
      files: files
    });
    
  } catch (error) {
    console.error(`Error fetching files from subfolder ${req.params.folderName}/${req.params.subfolderName}:`, error);
    res.status(500).json({ 
      error: `Failed to fetch files from subfolder '${req.params.folderName}/${req.params.subfolderName}'`,
      details: error.message 
    });
  }
});

// GET /api/files/:folderName - Fetch files from a specific subfolder
router.get('/files/:folderName', async (req, res) => {
  try {
    const { folderName } = req.params;
    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    
    if (!rootFolderId) {
      return res.status(400).json({ 
        error: 'GOOGLE_DRIVE_FOLDER_ID not configured in environment variables' 
      });
    }

    console.log(`Looking for folder: ${folderName} in root folder: ${rootFolderId}`);
    
    // Find the specific subfolder
    const targetFolder = await findFolderByName(rootFolderId, folderName);
    
    if (!targetFolder) {
      return res.status(404).json({ 
        error: `Folder '${folderName}' not found in the root directory`,
        message: `Make sure the folder '${folderName}' exists in your Google Drive root folder`
      });
    }

    console.log(`Found folder: ${targetFolder.name} with ID: ${targetFolder.id}`);
    
    // Get files from the specific folder
    const files = await getFilesFromSpecificFolder(targetFolder.id, folderName);
    
    console.log(`Files fetched successfully from ${folderName}:`, files.length);
    res.json({
      folder: folderName,
      count: files.length,
      files: files
    });
    
  } catch (error) {
    console.error(`Error fetching files from folder ${req.params.folderName}:`, error);
    res.status(500).json({ 
      error: `Failed to fetch files from folder '${req.params.folderName}'`,
      details: error.message 
    });
  }
});

// GET /api/files/:folderName/recursive - Fetch files from a specific subfolder including all nested subfolders
router.get('/files/:folderName/recursive', async (req, res) => {
  try {
    console.log("hello")
    const { folderName } = req.params;
    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    
    if (!rootFolderId) {
      return res.status(400).json({ 
        error: 'GOOGLE_DRIVE_FOLDER_ID not configured in environment variables' 
      });
    }

    console.log(`Looking for folder: ${folderName} in root folder: ${rootFolderId} (recursive)`);
    
    // Find the specific subfolder
    const targetFolder = await findFolderByName(rootFolderId, folderName);
    
    if (!targetFolder) {
      return res.status(404).json({ 
        error: `Folder '${folderName}' not found in the root directory`,
        message: `Make sure the folder '${folderName}' exists in your Google Drive root folder`
      });
    }

    console.log(`Found folder: ${targetFolder.name} with ID: ${targetFolder.id}`);
    
    // Get all files from the specific folder and its subfolders
    const files = await getAllFilesFromFolder(targetFolder.id, folderName);
    
    console.log(`Files fetched successfully from ${folderName} (recursive):`, Object.keys(files));
    res.json({
      folder: folderName,
      files: files
    });
    
  } catch (error) {
    console.error(`Error fetching files from folder ${req.params.folderName} (recursive):`, error);
    res.status(500).json({ 
      error: `Failed to fetch files from folder '${req.params.folderName}' (recursive)`,
      details: error.message 
    });
  }
});

// GET /api/folders - Get list of all subfolders in the root directory
router.get('/folders', async (req, res) => {
  try {
    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    
    if (!rootFolderId) {
      return res.status(400).json({ 
        error: 'GOOGLE_DRIVE_FOLDER_ID not configured in environment variables' 
      });
    }

    const response = await drive.files.list({
      q: `'${rootFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name)',
      pageSize: 1000
    });

    const folders = response.data.files.map(folder => ({
      id: folder.id,
      name: folder.name
    }));

    console.log('Folders found:', folders.map(f => f.name));
    res.json({
      count: folders.length,
      folders: folders
    });
    
  } catch (error) {
    console.error('Error fetching folders:', error);
    res.status(500).json({ 
      error: 'Failed to fetch folders from Google Drive',
      details: error.message 
    });
  }
});

// GET /api/files/test - Test Google Drive connection (existing functionality)
router.get('/files/test', async (req, res) => {
  try {
    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    
    if (!folderId) {
      return res.status(400).json({ 
        error: 'GOOGLE_DRIVE_FOLDER_ID not configured' 
      });
    }

    // Test by getting folder info
    const response = await drive.files.get({
      fileId: folderId,
      fields: 'id, name, mimeType'
    });

    res.json({ 
      message: 'Google Drive connection successful!',
      folder: response.data 
    });
    
  } catch (error) {
    console.error('Google Drive test failed:', error);
    res.status(500).json({ 
      error: 'Google Drive connection failed',
      details: error.message 
    });
  }
});

router.get('/files/:fileId/content', async (req, res) => {
  try {
    const { fileId } = req.params;
    
    console.log(`Fetching content for file ID: ${fileId}`);

    // Get the file using Google Drive API
    const fileResponse = await drive.files.get({
      fileId: fileId,
      alt: 'media' // This gets the actual file content, not metadata
    }, {
      responseType: 'arraybuffer'
    });

    // Get file metadata to determine the MIME type
    const metadataResponse = await drive.files.get({
      fileId: fileId,
      fields: 'name, mimeType'
    });

    const { name, mimeType } = metadataResponse.data;
    
    // Set appropriate headers
    res.set({
      'Content-Type': mimeType,
      'Content-Disposition': `inline; filename="${name}"`,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
    });

    // Send the file content
    res.send(Buffer.from(fileResponse.data));
    
  } catch (error) {
    console.error(`Error fetching file content for ID ${req.params.fileId}:`, error);
    
    if (error.code === 404) {
      res.status(404).json({ 
        error: 'File not found',
        details: 'The requested file could not be found or you do not have permission to access it.'
      });
    } else if (error.code === 403) {
      res.status(403).json({ 
        error: 'Access denied',
        details: 'You do not have permission to access this file.'
      });
    } else {
      res.status(500).json({ 
        error: 'Failed to fetch file content',
        details: error.message 
      });
    }
  }
});

// GET /api/files/:fileId/metadata - Get file metadata
router.get('/files/:fileId/metadata', async (req, res) => {
  try {
    const { fileId } = req.params;
    
    const response = await drive.files.get({
      fileId: fileId,
      fields: 'id, name, mimeType, size, createdTime, modifiedTime'
    });

    res.json(response.data);
    
  } catch (error) {
    console.error(`Error fetching metadata for file ID ${req.params.fileId}:`, error);
    res.status(500).json({ 
      error: 'Failed to fetch file metadata',
      details: error.message 
    });
  }
});

module.exports = router;