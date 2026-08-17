import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Device from '../models/Device.js';
import Service from '../models/Service.js';
import Technician from '../models/Technician.js';
import TechnicianSchedule from '../models/TechnicianSchedule.js';
import Appointment from '../models/Appointment.js';
import QueueEntry from '../models/QueueEntry.js';
import { hashPassword } from '../utils/authUtils.js';
import { ROLES, APPOINTMENT_STATUS, APPOINTMENT_SOURCE, DAYS_OF_WEEK } from '../utils/constants.js';
import { startOfDay } from '../utils/timeUtils.js';

dotenv.config();

const DEMO_PASSWORD = 'Demo123!';

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Device.deleteMany({}),
    Service.deleteMany({}),
    Technician.deleteMany({}),
    TechnicianSchedule.deleteMany({}),
    Appointment.deleteMany({}),
    QueueEntry.deleteMany({}),
  ]);

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@serviceslot.demo',
    passwordHash,
    role: ROLES.ADMIN,
    phone: '0300-1111111',
  });

  const receptionist = await User.create({
    name: 'Sara Ahmed',
    email: 'reception@serviceslot.demo',
    passwordHash,
    role: ROLES.RECEPTIONIST,
    phone: '0300-2222222',
  });

  const techUser1 = await User.create({
    name: 'Ahmed Khan',
    email: 'ahmed@serviceslot.demo',
    passwordHash,
    role: ROLES.TECHNICIAN,
    phone: '0300-3333333',
  });

  const techUser2 = await User.create({
    name: 'Fatima Ali',
    email: 'fatima@serviceslot.demo',
    passwordHash,
    role: ROLES.TECHNICIAN,
    phone: '0300-4444444',
  });

  const customer1 = await User.create({
    name: 'Ali Hassan',
    email: 'ali@customer.demo',
    passwordHash,
    role: ROLES.CUSTOMER,
    phone: '0300-5555555',
  });

  const customer2 = await User.create({
    name: 'Maryam Noor',
    email: 'maryam@customer.demo',
    passwordHash,
    role: ROLES.CUSTOMER,
    phone: '0300-6666666',
  });

  const customer3 = await User.create({
    name: 'Usman Tariq',
    email: 'usman@customer.demo',
    passwordHash,
    role: ROLES.CUSTOMER,
    phone: '0300-7777777',
  });

  const tech1 = await Technician.create({
    user: techUser1._id,
    specialization: 'Hardware & Screen Repair',
    isActive: true,
  });

  const tech2 = await Technician.create({
    user: techUser2._id,
    specialization: 'Software & Diagnostics',
    isActive: true,
  });

  const createSchedule = async (technicianId, offDays = ['sunday']) => {
    const entries = DAYS_OF_WEEK.map((day) => ({
      technician: technicianId,
      dayOfWeek: day,
      startTime: offDays.includes(day) ? '00:00' : '09:00',
      endTime: offDays.includes(day) ? '00:00' : day === 'friday' ? '17:00' : '17:00',
      isWorking: !offDays.includes(day),
    }));
    await TechnicianSchedule.insertMany(entries);
  };

  await createSchedule(tech1._id, ['sunday', 'wednesday']);
  await createSchedule(tech2._id, ['sunday']);

  const services = await Service.insertMany([
    {
      name: 'Laptop Diagnostics',
      description: 'Full hardware and software diagnostic check',
      category: 'Diagnostics',
      durationMinutes: 30,
      isActive: true,
      estimatedPrice: 1500,
    },
    {
      name: 'Screen Replacement',
      description: 'LCD/LED screen replacement for laptops',
      category: 'Hardware',
      durationMinutes: 90,
      isActive: true,
      estimatedPrice: 8500,
    },
    {
      name: 'Battery Replacement',
      description: 'Genuine battery replacement service',
      category: 'Hardware',
      durationMinutes: 60,
      isActive: true,
      estimatedPrice: 4500,
    },
    {
      name: 'Keyboard Replacement',
      description: 'Laptop keyboard replacement',
      category: 'Hardware',
      durationMinutes: 60,
      isActive: true,
      estimatedPrice: 3500,
    },
    {
      name: 'OS Installation',
      description: 'Windows/Linux installation and setup',
      category: 'Software',
      durationMinutes: 120,
      isActive: true,
      estimatedPrice: 2500,
    },
    {
      name: 'Software Troubleshooting',
      description: 'Virus removal, driver issues, performance tuning',
      category: 'Software',
      durationMinutes: 60,
      isActive: true,
      estimatedPrice: 2000,
    },
    {
      name: 'Cleaning & Maintenance',
      description: 'Internal cleaning and thermal paste application',
      category: 'Maintenance',
      durationMinutes: 60,
      isActive: true,
      estimatedPrice: 1800,
    },
  ]);

  const devices = await Device.insertMany([
    {
      customer: customer1._id,
      type: 'Laptop',
      brand: 'Dell',
      model: 'Inspiron 15 3520',
      serialNumber: 'DL-INS-001',
      notes: 'Screen flickering issue',
    },
    {
      customer: customer1._id,
      type: 'Laptop',
      brand: 'HP',
      model: 'ProBook 450 G8',
      serialNumber: 'HP-PB-002',
    },
    {
      customer: customer2._id,
      type: 'Laptop',
      brand: 'Lenovo',
      model: 'ThinkPad E14',
      serialNumber: 'LN-TP-003',
      notes: 'Battery not holding charge',
    },
    {
      customer: customer3._id,
      type: 'Laptop',
      brand: 'ASUS',
      model: 'VivoBook 15',
      serialNumber: 'AS-VB-004',
    },
  ]);

  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const makeTime = (baseDate, hours, minutes) => {
    const d = new Date(baseDate);
    d.setHours(hours, minutes, 0, 0);
    return d;
  };

  const appointments = await Appointment.insertMany([
    {
      customer: customer1._id,
      device: devices[0]._id,
      service: services[1]._id,
      technician: tech1._id,
      startAt: makeTime(today, 9, 0),
      endAt: makeTime(today, 10, 30),
      status: APPOINTMENT_STATUS.CONFIRMED,
      source: APPOINTMENT_SOURCE.ONLINE,
      createdBy: customer1._id,
      notes: 'Customer reported screen lines',
    },
    {
      customer: customer2._id,
      device: devices[2]._id,
      service: services[2]._id,
      technician: tech1._id,
      startAt: makeTime(today, 11, 0),
      endAt: makeTime(today, 12, 0),
      status: APPOINTMENT_STATUS.BOOKED,
      source: APPOINTMENT_SOURCE.ONLINE,
      createdBy: customer2._id,
    },
    {
      customer: customer3._id,
      device: devices[3]._id,
      service: services[0]._id,
      technician: tech2._id,
      startAt: makeTime(today, 10, 0),
      endAt: makeTime(today, 10, 30),
      status: APPOINTMENT_STATUS.ARRIVED,
      source: APPOINTMENT_SOURCE.ONLINE,
      createdBy: customer3._id,
    },
    {
      customer: customer1._id,
      device: devices[1]._id,
      service: services[5]._id,
      technician: tech2._id,
      startAt: makeTime(today, 14, 0),
      endAt: makeTime(today, 15, 0),
      status: APPOINTMENT_STATUS.BOOKED,
      source: APPOINTMENT_SOURCE.RECEPTION,
      createdBy: receptionist._id,
    },
    {
      customer: customer2._id,
      device: devices[2]._id,
      service: services[6]._id,
      technician: tech2._id,
      startAt: makeTime(tomorrow, 9, 30),
      endAt: makeTime(tomorrow, 10, 30),
      status: APPOINTMENT_STATUS.BOOKED,
      source: APPOINTMENT_SOURCE.ONLINE,
      createdBy: customer2._id,
    },
    {
      customer: customer1._id,
      device: devices[0]._id,
      service: services[0]._id,
      technician: tech1._id,
      startAt: makeTime(new Date(today.getTime() - 86400000 * 3), 10, 0),
      endAt: makeTime(new Date(today.getTime() - 86400000 * 3), 10, 30),
      status: APPOINTMENT_STATUS.COMPLETED,
      source: APPOINTMENT_SOURCE.ONLINE,
      createdBy: customer1._id,
      serviceNotes: 'Diagnostics completed - screen cable issue identified',
    },
  ]);

  await QueueEntry.create({
    appointment: appointments[2]._id,
    queueNumber: 'Q-001',
    status: 'waiting',
    priority: 0,
    queueDate: today,
    checkedInAt: new Date(),
  });

  console.log('\n✅ Seed completed successfully!\n');
  console.log('Demo accounts (password for all: Demo123!):');
  console.log('  Admin:        admin@serviceslot.demo');
  console.log('  Receptionist: reception@serviceslot.demo');
  console.log('  Technician:   ahmed@serviceslot.demo / fatima@serviceslot.demo');
  console.log('  Customer:     ali@customer.demo / maryam@customer.demo / usman@customer.demo');
  console.log('');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
