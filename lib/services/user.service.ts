import User, { IUser } from '../models/User';
import connectDB from '../mongodb';

export class UserService {
    static async getAllUsers(params: { page: number; limit: number; search?: string; role?: string }) {
        await connectDB();
        const { page, limit, search, role } = params;
        const query: any = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        if (role) {
            query.role = role;
        }

        const skip = (page - 1) * limit;
        const [users, total] = await Promise.all([
            User.find(query)
                .select('-password')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            User.countDocuments(query),
        ]);

        return {
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }

    static async getUserById(id: string) {
        await connectDB();
        return User.findById(id).select('-password');
    }

    static async createUser(userData: Partial<IUser>) {
        await connectDB();
        const existingUser = await User.findOne({ email: userData.email });
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        const bcrypt = require('bcryptjs');
        if (userData.password) {
            userData.password = await bcrypt.hash(userData.password, 10);
        }

        const user = new User(userData);
        await user.save();
        return user;
    }

    static async updateUser(id: string, userData: Partial<IUser>) {
        await connectDB();
        if (userData.password) {
            const bcrypt = require('bcryptjs');
            userData.password = await bcrypt.hash(userData.password, 10);
        }
        return User.findByIdAndUpdate(id, { $set: userData }, { new: true }).select('-password');
    }

    static async deleteUser(id: string) {
        await connectDB();
        return User.findByIdAndDelete(id);
    }
}
