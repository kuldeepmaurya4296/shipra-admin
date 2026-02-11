import Admin, { IAdmin } from '../models/Admin';
import connectDB from '../mongodb';

export class AdminService {
    static async getAllAdmins(params: { page: number; limit: number; search?: string; role?: string }) {
        await connectDB();
        const { page, limit, search, role } = params;
        const query: any = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { employeeId: { $regex: search, $options: 'i' } },
            ];
        }

        if (role) {
            query.role = role;
        }

        const skip = (page - 1) * limit;
        const [admins, total] = await Promise.all([
            Admin.find(query)
                .select('-password')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Admin.countDocuments(query),
        ]);

        return {
            admins,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }

    static async getAdminById(id: string) {
        await connectDB();
        return Admin.findById(id).select('-password');
    }

    static async getAdminByEmail(email: string) {
        await connectDB();
        return Admin.findOne({ email });
    }

    static async createAdmin(adminData: Partial<IAdmin>) {
        await connectDB();
        const existingAdmin = await Admin.findOne({ email: adminData.email });
        if (existingAdmin) {
            throw new Error('Admin with this email already exists');
        }

        const bcrypt = require('bcryptjs');
        if (adminData.password) {
            adminData.password = await bcrypt.hash(adminData.password, 10);
        }

        const admin = new Admin(adminData);
        await admin.save();

        // Return without password
        const result = admin.toObject();
        delete result.password;
        return result;
    }

    static async updateAdmin(id: string, adminData: Partial<IAdmin>) {
        await connectDB();
        if (adminData.password) {
            const bcrypt = require('bcryptjs');
            adminData.password = await bcrypt.hash(adminData.password, 10);
        }
        return Admin.findByIdAndUpdate(id, { $set: adminData }, { new: true }).select('-password');
    }

    static async deleteAdmin(id: string) {
        await connectDB();
        return Admin.findByIdAndDelete(id);
    }

    static async updateLastLogin(id: string) {
        await connectDB();
        return Admin.findByIdAndUpdate(id, { $set: { lastLogin: new Date() } });
    }
}
