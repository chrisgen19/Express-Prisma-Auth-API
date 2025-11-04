// routes/users.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();
const auth = require('../middleware/auth'); // Import auth middleware

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private
 */
router.get('/', auth, async (req, res) => {
  try {
    // We use 'select' to explicitly exclude the password
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Update a user
 * @access  Private
 */
router.put('/:id', auth, async (req, res) => {
  const { email, name } = req.body;
  const userId = parseInt(req.params.id);

  try {
    // Note: In a real app, you'd add role checks here.
    // For example, is req.user.id === userId (editing self)
    // or does req.user.role === 'ADMIN' (editing others)
    
    // For this guide, we'll just check if the user exists
    let user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        email: email || user.email, // Keep old value if not provided
        name: name || user.name,
      },
      select: { // Return the user, but exclude password
        id: true,
        email: true,
        name: true,
      },
    });

    res.json(updatedUser);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete a user
 * @access  Private
 */
router.delete('/:id', auth, async (req, res) => {
  const userId = parseInt(req.params.id);

  try {
    // Add role checks here in a real app (e.g., only Admin can delete)
    
    let user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    res.json({ msg: 'User deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;