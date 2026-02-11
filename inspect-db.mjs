
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

// Manual .env.local parsing
const envContent = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf-8');
const match = envContent.match(/MONGODB_URI\s*=\s*(.*)/);
let MONGODB_URI = match ? match[1].trim() : '';
// Remove quotes if present
if (MONGODB_URI.startsWith('"') || MONGODB_URI.startsWith("'")) {
    MONGODB_URI = MONGODB_URI.substring(1, MONGODB_URI.length - 1);
}
// Remove trailing comments
if (MONGODB_URI.includes('#')) {
    MONGODB_URI = MONGODB_URI.split('#')[0].trim();
}

if (!MONGODB_URI) {
    console.error('MONGODB_URI not found');
    process.exit(1);
}

const UserSchema = new mongoose.Schema({ name: String, email: String, role: String }, { strict: false });
const BirdSchema = new mongoose.Schema({ name: String, model: String, status: String }, { strict: false });
const BookingSchema = new mongoose.Schema({ from: String, to: String, amount: Number, status: String }, { strict: false });
const PilotSchema = new mongoose.Schema({ name: String, email: String, status: String }, { strict: false });
const StationSchema = new mongoose.Schema({ name: String, code: String, active: Boolean }, { strict: false });

async function inspectDB() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        const User = mongoose.models.User || mongoose.model('User', UserSchema);
        const Bird = mongoose.models.Bird || mongoose.model('Bird', BirdSchema);
        const Booking = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
        const Pilot = mongoose.models.Pilot || mongoose.model('Pilot', PilotSchema);
        const Station = mongoose.models.Station || mongoose.model('Station', StationSchema);

        const counts = {
            users: await User.countDocuments(),
            birds: await Bird.countDocuments(),
            bookings: await Booking.countDocuments(),
            pilots: await Pilot.countDocuments(),
            stations: await Station.countDocuments()
        };

        console.log('--- Counts ---');
        console.table(counts);

        console.log('\n--- Sample Users ---');
        const users = await User.find().limit(5);
        console.log(JSON.stringify(users, null, 2));

        console.log('\n--- Sample Birds ---');
        const birds = await Bird.find().limit(2);
        console.log(JSON.stringify(birds, null, 2));

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
}

inspectDB();
