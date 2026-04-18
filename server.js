const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

const db = new sqlite3.Database('./cloudscheduler.db');

// --- CUSTOMER API: Submit a booking ---
app.post('/api/book-upgrade', (req, res) => {
    const { case_number, instance_name, env_type, csa_name, csa_email, schedule_date, time_slot } = req.body;
    const sql = `INSERT INTO upgrades (case_number, instance_name, env_type, csa_name, csa_email, schedule_date, time_slot) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [case_number, instance_name, env_type, csa_name, csa_email, schedule_date, time_slot], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, id: this.lastID });
    });
});

// --- ADMIN API: Get all bookings ---
app.get('/api/admin/upgrades', (req, res) => {
    db.all("SELECT * FROM upgrades ORDER BY schedule_date ASC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- ADMIN API: Update Staff Assignment ---
app.patch('/api/admin/assign', (req, res) => {
    const { id, staff_name } = req.body;
    db.run("UPDATE upgrades SET assigned_staff = ? WHERE id = ?", [staff_name, id], (err) => {
        if (err) res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// --- STAFF API: Get all staff members ---
app.get('/api/staff', (req, res) => {
    db.all("SELECT * FROM staff", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- STAFF API: Add a new staff member ---
app.post('/api/staff/add', (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    db.run("INSERT INTO staff (name) VALUES (?)", [name], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, id: this.lastID, name: name });
    });
});

// --- STAFF API: Remove a staff member ---
app.delete('/api/staff/remove/:id', (req, res) => {
    const id = req.params.id;
    db.run("DELETE FROM staff WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, changes: this.changes });
    });
});

// --- ADMIN API: Update Time Slot ---
app.patch('/api/admin/update-slot', (req, res) => {
    const { id, time_slot } = req.body;
    db.run("UPDATE upgrades SET time_slot = ? WHERE id = ?", [time_slot, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// --- ADMIN API: Reschedule Date ---
app.patch('/api/admin/reschedule', (req, res) => {
    const { id, schedule_date } = req.body;
    db.run("UPDATE upgrades SET schedule_date = ? WHERE id = ?", [schedule_date, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));