const mongodb = require('mongodb');
const MongoClient = mongodb.MongoClient;

let _db;

const mongoConnect = (callback) =>{
    MongoClient.connect('mongodb+srv://nodeApp:PxS8bWttVDC.nAi@node-shop.psmrnmg.mongodb.net/shop?retryWrites=true&w=majority&appName=node-shop')
        .then(client=>{
            console.log("Atlas db Connected.");
            _db = client.db();
            callback();
        })
        .catch(err=>{
            console.log(err);
            throw err;
        });
};

const getDb = () =>{
    if(_db){
        return _db;
    }
    throw "No database found!!!";
}

module.exports = {
    mongoConnect : mongoConnect,
    getDb : getDb
};
