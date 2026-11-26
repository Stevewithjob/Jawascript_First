
const router = require('express').Router();

// routovani ohledne clanku
router.use('/items', (req, res, next) => {
    if (req.session.prihlasenyUzivatel) {
        next();
    } else {
        res.redirect('/users');
    }
});

router.use('/items', require('./itemsRouter'));

// routovani ohledne uzivatelu
router.use('/users', require('./usersRouter'));

// reakce na custom URL
router.get(['/', '/index'], (req, res) => {
    res.render('index', {
        titulek: 'Nový zaměstanec',
        jmeno: 'Miroslav Greguš',
        cas: new Date(),
    });
});

router.get('/odpocet', (req, res) => {
    res.render('odpocet');
});

router.get('/kontakt', (req, res) => {
    res.render('kontakt');
});

router.get('/sluzby', (req, res) => {
    res.render('sluzby');
});

// odchyceni neznamych URL
router.use((req, res) => {
    res.render('error');
});

module.exports = router;
