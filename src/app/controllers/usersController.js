const model = require('../models/usersModel.js');

exports.signForm = (req, res) => {
    if (req.session.prihlasenyUzivatel) {
        return res.redirect('/users/profile');
    }

    res.render('users', {
        titulek: 'Uživatelé',
    });
};

// Přihlášení
exports.process = (req, res) => {
    const jmeno = req.body.jmeno;
    const heslo = req.body.heslo;

    if (model.existuje(jmeno)) {
        if (model.overitHeslo(jmeno, heslo)) {
            req.session.prihlasenyUzivatel = jmeno;
            return res.redirect('/users/profile');
        }

        return res.status(401).send('Nesprávné heslo.');
    }

    res.status(401).send('Tento účet neexistuje. Nejdřív se zaregistruj.');
};

// Registrace
exports.register = (req, res) => {
    const jmeno = req.body.jmeno;
    const heslo = req.body.heslo;

    if (!jmeno || !heslo) {
        return res.status(400).send('Vyplň uživatelské jméno a heslo.');
    }

    if (model.existuje(jmeno)) {
        return res.status(409).send(
            'Toto uživatelské jméno už existuje. Vyber si jiné.'
        );
    }

    model.pridatUzivatele(jmeno, heslo);

    req.session.prihlasenyUzivatel = jmeno;
    res.redirect('/users/profile');
};

// Profil
exports.profile = (req, res) => {
    if (req.session.prihlasenyUzivatel) {
        return res.render('profile', {
            titulek: req.session.prihlasenyUzivatel,
            jmeno: req.session.prihlasenyUzivatel,
        });
    }

    res.redirect('/users');
};

// Odhlášení
exports.signout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Chyba při odhlášení.');
        }

        res.redirect('/index');
    });
};

// Smazání účtu
exports.deleteAccount = (req, res) => {
    const jmeno = req.session.prihlasenyUzivatel;
    const heslo = req.body.heslo;

    if (!jmeno || !model.existuje(jmeno)) {
        return res.redirect('/users');
    }

    // Kontrola hesla před smazáním
    if (!heslo || !model.overitHeslo(jmeno, heslo)) {
        return res.status(401).send(
            'Nesprávné heslo. Účet nebyl smazán.'
        );
    }

    const smazano = model.smazatUzivatele(jmeno);

    if (!smazano) {
        return res.status(500).send('Účet se nepodařilo smazat.');
    }

    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send(
                'Účet byl smazán, ale odhlášení selhalo.'
            );
        }

        res.redirect('/index');
    });
};
