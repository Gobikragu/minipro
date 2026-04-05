const Attendance = require('../models/Attendance');

const getToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const getTimeStr = () => {
  const now = new Date();
  return String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
};

exports.checkIn = async (req, res) => {
  try {
    const today = getToday();
    const tomorrow = new Date(today.getTime() + 86400000);
    const existing = await Attendance.findOne({ employee: req.user._id, date: { $gte: today, $lt: tomorrow } });
    if (existing && existing.checkIn) return res.status(400).json({ success: false, message: 'Already checked in today' });
    const record = await Attendance.findOneAndUpdate(
      { employee: req.user._id, date: today },
      { checkIn: getTimeStr(), status: 'Present' },
      { upsert: true, new: true }
    );
    res.json({ success: true, message: 'Check-in recorded', record });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.checkOut = async (req, res) => {
  try {
    const today = getToday();
    const tomorrow = new Date(today.getTime() + 86400000);
    const record = await Attendance.findOne({ employee: req.user._id, date: { $gte: today, $lt: tomorrow } });
    if (!record || !record.checkIn) return res.status(400).json({ success: false, message: 'Please check in first before checking out.' });
    if (record.checkOut) return res.status(400).json({ success: false, message: 'Already checked out today' });
    const now = new Date();
    const [inH, inM] = record.checkIn.split(':').map(Number);
    const hoursWorked = ((now.getHours() * 60 + now.getMinutes()) - (inH * 60 + inM)) / 60;
    record.checkOut = getTimeStr();
    record.hoursWorked = Math.max(0, Math.round(hoursWorked * 100) / 100);
    await record.save();
    res.json({ success: true, message: 'Check-out recorded', record });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();
    const records = await Attendance.find({ employee: req.user._id, date: { $gte: new Date(y, m-1, 1), $lte: new Date(y, m, 0, 23, 59, 59) } }).sort({ date: 1 });
    const presentDays = records.filter(r => r.status === 'Present').length;
    const leaveDays = records.filter(r => r.status === 'Leave').length;
    const totalHours = records.reduce((sum, r) => sum + (r.hoursWorked || 0), 0);
    res.json({ success: true, records, summary: { presentDays, leaveDays, totalHours: Math.round(totalHours * 10) / 10 } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const { employeeId, date, month, year } = req.query;
    const query = {};
    if (employeeId) query.employee = employeeId;
    if (date) {
      const d = new Date(date);
      const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      query.date = { $gte: s, $lt: new Date(s.getTime() + 86400000) };
    } else if (month && year) {
      query.date = { $gte: new Date(year, month-1, 1), $lte: new Date(year, month, 0, 23, 59, 59) };
    }
    const records = await Attendance.find(query).populate('employee', 'name avatar department employeeId').sort({ date: -1 });
    res.json({ success: true, records });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.markAttendance = async (req, res) => {
  try {
    const { employeeId, date, status, checkIn, checkOut, note } = req.body;
    const d = new Date(date);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const record = await Attendance.findOneAndUpdate(
      { employee: employeeId, date: dayStart },
      { status, checkIn, checkOut, note },
      { upsert: true, new: true }
    ).populate('employee', 'name employeeId');
    res.json({ success: true, message: 'Attendance marked', record });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};