require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Transport = require('./models/Transport');

const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Jaipur', 'Ahmedabad', 'Lucknow'];
const transportTypes = ['Bus', 'Train', 'Flight', 'Car', 'Bike'];

const transportData = {
  Bus: [
    { name: 'VRL Travels', operator: 'VRL', duration: '18h 30m', price: 1200 },
    { name: 'SRS Travels', operator: 'SRS', duration: '16h 45m', price: 950 },
    { name: 'Orange Tours', operator: 'Orange', duration: '20h 00m', price: 800 },
    { name: 'Neeta Travels', operator: 'Neeta', duration: '14h 30m', price: 1100 },
  ],
  Train: [
    { name: 'Rajdhani Express', operator: 'Indian Railways', duration: '17h 00m', price: 2500 },
    { name: 'Shatabdi Express', operator: 'Indian Railways', duration: '8h 30m', price: 1800 },
    { name: 'Duronto Express', operator: 'Indian Railways', duration: '22h 00m', price: 1500 },
    { name: 'Garib Rath', operator: 'Indian Railways', duration: '19h 45m', price: 900 },
  ],
  Flight: [
    { name: 'IndiGo', operator: 'IndiGo', duration: '2h 15m', price: 4500 },
    { name: 'Air India', operator: 'Air India', duration: '2h 30m', price: 5200 },
    { name: 'SpiceJet', operator: 'SpiceJet', duration: '2h 00m', price: 3800 },
    { name: 'Vistara', operator: 'Vistara', duration: '2h 45m', price: 6000 },
  ],
  Car: [
    { name: 'Zoomcar Sedan', operator: 'Zoomcar', duration: '16h 00m', price: 3500 },
    { name: 'Revv Hatchback', operator: 'Revv', duration: '18h 30m', price: 2800 },
    { name: 'Myles SUV', operator: 'Myles', duration: '15h 00m', price: 5000 },
    { name: 'Drivezy Compact', operator: 'Drivezy', duration: '17h 00m', price: 2200 },
  ],
  Bike: [
    { name: 'Royal Enfield', operator: 'Royal Brothers', duration: '20h 00m', price: 1500 },
    { name: 'Honda Activa', operator: 'Bounce', duration: '22h 30m', price: 800 },
    { name: 'Yamaha FZ', operator: 'ONN Bikes', duration: '19h 00m', price: 1200 },
    { name: 'KTM Duke', operator: 'Vogo', duration: '18h 00m', price: 1800 },
  ],
};

const departureTimes = ['06:00', '08:30', '10:00', '12:30', '15:00', '18:00', '20:30', '22:00'];

function addDuration(departure, durationStr) {
  const [dh, dm] = departure.split(':').map(Number);
  const match = durationStr.match(/(\d+)h\s*(\d+)m/);
  const hours = parseInt(match[1]);
  const mins = parseInt(match[2]);
  let totalMins = dh * 60 + dm + hours * 60 + mins;
  const ah = Math.floor(totalMins / 60) % 24;
  const am = totalMins % 60;
  return `${String(ah).padStart(2, '0')}:${String(am).padStart(2, '0')}`;
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-transport');
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Transport.deleteMany({});

    await User.create({
      name: 'Admin User',
      email: 'admin@smarttransport.com',
      password: 'admin123',
      phone: '9876543210',
      role: 'admin',
    });

    await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: 'user123',
      phone: '9876543211',
      role: 'user',
    });

    const transports = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 0; day < 14; day++) {
      const travelDate = new Date(today);
      travelDate.setDate(travelDate.getDate() + day);

      for (const type of transportTypes) {
        const items = transportData[type];
        for (let i = 0; i < items.length; i++) {
          const source = cities[Math.floor(Math.random() * cities.length)];
          let destination = cities[Math.floor(Math.random() * cities.length)];
          while (destination === source) {
            destination = cities[Math.floor(Math.random() * cities.length)];
          }
          const item = items[i];
          const departure = departureTimes[Math.floor(Math.random() * departureTimes.length)];
          const seats = type === 'Flight' ? 180 : type === 'Train' ? 72 : type === 'Bus' ? 40 : 4;

          transports.push({
            transportType: type,
            name: item.name,
            source,
            destination,
            departureTime: departure,
            arrivalTime: addDuration(departure, item.duration),
            duration: item.duration,
            travelDate,
            availableSeats: Math.floor(Math.random() * seats * 0.7) + Math.floor(seats * 0.3),
            totalSeats: seats,
            price: item.price + Math.floor(Math.random() * 500),
            operator: item.operator,
            amenities: type === 'Flight' ? ['WiFi', 'Meals', 'Entertainment'] : type === 'Train' ? ['Bedding', 'Meals'] : ['AC', 'Water'],
            isActive: true,
          });
        }
      }
    }

    await Transport.insertMany(transports);
    console.log(`Seeded ${transports.length} transports`);
    console.log('Admin: admin@smarttransport.com / admin123');
    console.log('User: user@example.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
