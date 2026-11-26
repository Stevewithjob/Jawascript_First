
const session = require('express-session');
const model = require('../models/usersModel.js');

exports.signForm = (req, res) => {
    if (req.session.prihlasenyUzivatel) {
        res.redirect('/users/profile');
    } else {
        res.render('users', {
            titulek: 'Uživatelé',
        });
    }
};

exports.process = (req, res) => {
    const jmeno = req.body.jmeno;
    const heslo = req.body.heslo;

    if (model.existuje(jmeno)) {
        if (model.overitHeslo(jmeno, heslo)) {
            req.session.prihlasenyUzivatel = jmeno;
            res.redirect('/users/profile');
        } else {
            res.redirect('/users');
        }
    } else {
        model.pridatUzivatele(jmeno, heslo);
        res.redirect('/users/profile');
    }
};

exports.profile = (req, res) => {
    if (req.session.prihlasenyUzivatel) {
        res.render('profile', {
            titulek: req.session.prihlasenyUzivatel,
            jmeno: req.session.prihlasenyUzivatel,
        });
    } else {
        res.redirect('/users');
    }
};

exports.signout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Chyba při odhlášení.');
        }

        res.redirect('/index');
    });
};

exports.deleteAccount = (req, res) => {
    const jmeno = req.session.prihlasenyUzivatel;

    if (!jmeno) {
        return res.redirect('/users');
    }

    if (!model.existuje(jmeno)) {
        return res.redirect('/users');
    }

    if (typeof model.smazatUzivatele !== 'function') {
        return res.status(500).send(
            'V usersModel.js chybí funkce smazatUzivatele().'
        );
    }

    model.smazatUzivatele(jmeno);

    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Účet byl smazán, ale odhlášení selhalo.');
        }

        res.redirect('/index');
    });
};
