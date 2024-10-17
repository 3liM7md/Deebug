import { retrieveFile } from '../utils/cloudStorage';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { id } = req.query;
      const { content, fileType } = await retrieveFile(id);
      res.status(200).json({ content, fileType });
    } catch (error) {
      console.error('Error retrieving file:', error);
      res.status(404).json({ error: 'File not found' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}