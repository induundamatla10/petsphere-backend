const express = require('express');
const router = express.Router();
router.get('/', (req, res) => res.json({ message: 'Donations route' }));
module.exports = router;