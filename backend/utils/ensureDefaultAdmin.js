import User from '../models/User.js';

const DEFAULT_ADMIN = {
    username: process.env.DEFAULT_ADMIN_USERNAME || 'admin',
    email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@revezli.ai',
    password: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin123!',
};

const ensureDefaultAdmin = async () => {
    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingAdmin) {
        return existingAdmin;
    }

    const existingDefaultUser = await User.findOne({ email: DEFAULT_ADMIN.email });

    if (existingDefaultUser) {
        existingDefaultUser.role = 'admin';
        await existingDefaultUser.save();
        return existingDefaultUser;
    }

    const adminUser = await User.create({
        username: DEFAULT_ADMIN.username,
        email: DEFAULT_ADMIN.email,
        password: DEFAULT_ADMIN.password,
        role: 'admin',
    });

    return adminUser;
};

export default ensureDefaultAdmin;
