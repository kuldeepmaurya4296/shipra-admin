import mongoose, { Schema, Document } from 'mongoose';

export interface IAdmin extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string;
    phone?: string;
    role: 'super_admin' | 'admin' | 'moderator';
    profileImage?: string;

    // Identity Documents
    aadharNumber?: string;
    aadharImage?: string;
    panNumber?: string;
    panImage?: string;

    // Personal Details
    dateOfBirth?: Date;
    gender?: string;
    bloodGroup?: string;
    whatsappNumber?: string;
    callingNumber?: string;
    emergencyContact?: string;
    emergencyContactName?: string;

    // Address
    currentAddress?: string;
    permanentAddress?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;

    // Professional
    designation?: string;
    department?: string;
    employeeId?: string;
    joiningDate?: Date;

    // Permissions & Status
    isActive: boolean;
    isVerified: boolean;
    lastLogin?: Date;
    permissions?: string[];

    // Metadata
    createdBy?: string;
    createdAt: Date;
    updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['super_admin', 'admin', 'moderator'], default: 'admin' },
    profileImage: { type: String },

    // Identity Documents
    aadharNumber: { type: String },
    aadharImage: { type: String },
    panNumber: { type: String },
    panImage: { type: String },

    // Personal Details
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other', ''] },
    bloodGroup: { type: String },
    whatsappNumber: { type: String },
    callingNumber: { type: String },
    emergencyContact: { type: String },
    emergencyContactName: { type: String },

    // Address
    currentAddress: { type: String },
    permanentAddress: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    country: { type: String, default: 'India' },

    // Professional
    designation: { type: String },
    department: { type: String },
    employeeId: { type: String },
    joiningDate: { type: Date },

    // Permissions & Status
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    lastLogin: { type: Date },
    permissions: [{ type: String }],

    // Metadata
    createdBy: { type: String },
}, {
    timestamps: true
});

export default mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);
