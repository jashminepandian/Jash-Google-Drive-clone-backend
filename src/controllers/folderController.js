import prisma from "../prismaClient";
export const createFolder = async (req, res) => {
    try {
        const { name, parent_id } = req.body;
        if (!name)
            return res.status(400).json({ message: "Folder name required" });
        const folder = await prisma.folder.create({
            data: {
                name,
                parent_id: parent_id || null,
                user_id: req.user.id,
            },
        });
        res.status(201).json(folder);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error creating folder" });
    }
};
export const getFolders = async (req, res) => {
    try {
        const folders = await prisma.folder.findMany({
            where: { user_id: req.user.id, is_deleted: false },
            include: { other_folders: true, files: true },
        });
        res.json(folders);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching folders" });
    }
};
export const deleteFolder = async (req, res) => {
    try {
        const { id } = req.params;
        const folder = await prisma.folder.update({
            where: { id },
            data: { is_deleted: true },
        });
        res.json({ message: "Folder deleted", folder });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error deleting folder" });
    }
};
