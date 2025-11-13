    const express = require('express');
    const router = express.Router();

    const songService = require('../services/songService');
    const apiSecurity = require('../middleware/apiSecurity');

    // POST routes
    router.post('/add', apiSecurity.requireLogin, songService.add);
    
    // GET routes - specific routes before parameterized routes
    router.get('/all', songService.getAll);
    router.get('/all2', apiSecurity.requireAdmin, songService.getAll2); // Admin only
    router.get('/user-songs', apiSecurity.requireLogin, songService.getUserSongs);
    router.get('/title', songService.getTitles);
    
    // PUT routes - specific routes before parameterized routes
    router.put('/:id/update', apiSecurity.requireAdmin, songService.updateStatus); // Admin only (status changes)
    router.put('/:id', apiSecurity.requireLogin, songService.updateSong); // User can edit their own songs
    
    // DELETE routes
    router.delete('/:id/delete', apiSecurity.requireAdmin, songService.deleteSong); // Admin only
    
    // GET routes with params - MUST come last
    router.get('/:id', songService.getOne);
    

    module.exports = router;