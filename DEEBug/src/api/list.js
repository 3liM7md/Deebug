import { listFiles } from '../utils/cloudStorage';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const files = await listFiles();
      res.status(200).json({ files });
    } catch (error) {
      console.error('Error listing files:', error);
      res.status(500).json({ error: 'Failed to list files' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}