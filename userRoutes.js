const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all activities
router.get('/activities', async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT id, user_id, user_name, user_email, activity_name, activity_description, activity_date, activity_time, activity_duration, activity_status, goal_target, goal_achieved, created_at, updated_at FROM user_activities`);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET specific activity
router.get('/activities/:id', async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT id, user_id, user_name, user_email, activity_name, activity_description, activity_date, activity_time, activity_duration, activity_status, goal_target, goal_achieved, created_at, updated_at FROM user_activities WHERE id = ?`, [req.params.id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Activity not found' });
        }
        
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET activities by user
router.get('/users/:user_id/activities', async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT id, user_id, user_name, user_email, activity_name, activity_description, activity_date, activity_time, activity_duration, activity_status, goal_target, goal_achieved, created_at, updated_at FROM user_activities WHERE user_id = ?`, [req.params.user_id]);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST create new activity
router.post('/activities', async (req, res) => {
    try {
        const { user_id, user_name, user_email, activity_name, activity_description, activity_date, activity_time, activity_duration, activity_status, goal_target, goal_achieved } = req.body;
        
        // Validate required fields
        if (!user_id || !user_name || !user_email || !activity_name || !activity_date || !activity_time) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: user_id, user_name, user_email, activity_name, activity_date, activity_time' 
            });
        }
        
        const [result] = await db.query(
            `INSERT INTO user_activities (user_id, user_name, user_email, activity_name, activity_description, activity_date, activity_time, activity_duration, activity_status, goal_target, goal_achieved) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, user_name, user_email, activity_name, activity_description, activity_date, activity_time, activity_duration || null, activity_status || 'pending', goal_target || null, goal_achieved || 0]
        );
        
        const [newActivity] = await db.query(`SELECT * FROM user_activities WHERE id = ?`, [result.insertId]);
        
        res.status(201).json({ 
            success: true, 
            message: 'Activity created successfully',
            data: newActivity[0]
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// PUT update activity
router.put('/activities/:id', async (req, res) => {
    try {
        const { activity_name, activity_description, activity_date, activity_time, activity_duration, activity_status, goal_target, goal_achieved } = req.body;
        
        const [existingActivity] = await db.query(`SELECT * FROM user_activities WHERE id = ?`, [req.params.id]);
        
        if (existingActivity.length === 0) {
            return res.status(404).json({ success: false, error: 'Activity not found' });
        }
        
        await db.query(
            `UPDATE user_activities SET 
             activity_name = ?, activity_description = ?, activity_date = ?, activity_time = ?, 
             activity_duration = ?, activity_status = ?, goal_target = ?, goal_achieved = ?
             WHERE id = ?`,
            [activity_name, activity_description, activity_date, activity_time, activity_duration, activity_status, goal_target, goal_achieved, req.params.id]
        );
        
        const [updatedActivity] = await db.query(`SELECT * FROM user_activities WHERE id = ?`, [req.params.id]);
        
        res.json({ 
            success: true, 
            message: 'Activity updated successfully',
            data: updatedActivity[0]
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// DELETE activity
router.delete('/activities/:id', async (req, res) => {
    try {
        const [existingActivity] = await db.query(`SELECT * FROM user_activities WHERE id = ?`, [req.params.id]);
        
        if (existingActivity.length === 0) {
            return res.status(404).json({ success: false, error: 'Activity not found' });
        }
        
        await db.query(`DELETE FROM user_activities WHERE id = ?`, [req.params.id]);
        
        res.json({ 
            success: true, 
            message: 'Activity deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST register user
router.post('/users/register', async (req, res) => {
    try {
        const { user_id, user_name, user_email } = req.body;
        
        // Validate required fields
        if (!user_id || !user_name || !user_email) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: user_id, user_name, user_email' 
            });
        }
        
        // Check if user already exists
        const [existingUser] = await db.query(`SELECT * FROM user_activities WHERE user_email = ? LIMIT 1`, [user_email]);
        
        if (existingUser.length > 0) {
            return res.status(409).json({ success: false, error: 'Email already exists' });
        }
        
        res.status(201).json({ 
            success: true, 
            message: 'User registered successfully',
            data: {
                user_id,
                user_name,
                user_email,
                created_at: new Date().toISOString()
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET user info
router.get('/users/:user_id', async (req, res) => {
    try {
        const [rows] = await db.query(`SELECT DISTINCT user_id, user_name, user_email FROM user_activities WHERE user_id = ? LIMIT 1`, [req.params.user_id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;