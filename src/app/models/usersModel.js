const bcrypt = require('bcryptjs');
const jsondb = require('simple-json-db');
const db = new jsondb('../data/users.json');

exports.existuje = (jmeno) => {
    return db.has(jmeno);
};

exports.overitHeslo = (jmeno, heslo) => {
    if (db.has(jmeno)) {
        let data = db.get(jmeno);
        return bcrypt.compareSync(heslo, data.heslo);
    }

    return false;
};

exports.pridatUzivatele = (jmeno, heslo) => {
    if (!db.has(jmeno)) {
        db.set(jmeno, {
            heslo: bcrypt.hashSync(heslo, 10),
        });
    }
};

exports.smazatUzivatele = (jmeno) => {
    if (db.has(jmeno)) {
        db.delete(jmeno);
        return true;
    }

    return false;
};
