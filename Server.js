const Koa = require('koa')
const router = new (require('@koa/router'))()
const bodyParser = require('koa-bodyparser')
const serve = require('koa-static')
const path = require('path')
const fs = require('fs')
const sqlite3 = require('sqlite3').verbose()
const bcrypt = require('bcrypt');

//------------------- Requires ---------------------\\

const app = new Koa()

app.use(bodyParser())
app.use(serve(path.join(__dirname, 'public')))

//------------------- Data Base ---------------------\\

const db = new sqlite3.Database('Db/YangEntregasDb.db', (err) => {
    if (err) 
        console.error('Erro na Db', err.message, db)
    else 
        console.log('Working')
})

//------------------- Localizaçao ---------------------\\

router.get('/', async (ctx) => {
    ctx.type = 'html'
    ctx.body = fs.createReadStream(path.join(__dirname, "public", "Index.html"))
})



//------------------- Register ---------------------\\s


router.post("/Registro", async (thingy) => {
    const {Gmail, Password, Name} = thingy.request.body;

    const hashedPassword = await bcrypt.hash(Password, 10);

    if (!Name || !Gmail || !Password) {
        console.log("Error: Missing something");
        return;
    }

    const insertQuery = `
        INSERT INTO LoginDb (Email, Password, Nome)
        VALUES (?, ?, ?)
    `;

try{
    db.run(insertQuery, [Gmail, hashedPassword, Name], function(err) {
        if (err){
            console.log("Erro.", err.message);
            thingy.body = "Error checking user";
        }
        else {
            console.log(hashedPassword);
            console.log("User registered!");
        }
    });}
    catch{
        console.log(err);
    }
    console.log("Redirect Agora");
    thingy.redirect("/Login.html");
});

//------------------- LOGIN ---------------------\\

router.post("/Login", async (thingy) => {
    const {Email, Password} = thingy.request.body;


    if ( !Email || !Password) {
        console.log("Error: Missing something");
        thingy.body = "Missing Email, or Password";
        return;
    }

    const ifExistQuery = `
        SELECT EXISTS (
            SELECT 1
            FROM LoginDb 
            WHERE Email = ? AND PassWord = ?
        ) AS userExists;
    `;
    
    let funfou = 0; // 1 - Nao deu, 0 - Deu.

    try{
    await db.get(ifExistQuery, [Email, Password], function (err, row) {
        if (err) {
            funfou =+ 1; 
        } 
        else if (row.userExists) {  
            console.log("Login successful:", Email);     
        } 
        else {
            console.log("Email Fake"); 
            funfou =+ 1;
        }
    });}
    catch(err)
        {
            console.log(err);
        }
    if(funfou === 0){
        thingy.redirect("/LoginSucess.html");
    }
    else{
        thingy.redirect("/LoginErro.html");
    }
});

// -------------- Add Carrinho ----------------\\
router.post("/AddCarrinho", async (Thingy) => {
    console.log("Tecnicamente entrou");

    const { Id, Img, Nome, Price, Desc } = Thingy.request.body;
    const Ammount = 1;

    const CarrinhoQuery = `
        INSERT INTO carrinho (ProductId, Image, Name, Price, Ammount)
        VALUES (?, ?, ?, ?, ?)
    `;
    const UpdateAmmount= `
        UPDATE carrinho
            SET Ammount = Ammount + 1
            WHERE ProductId = ?
    `;
try{
    await db.run(CarrinhoQuery, [Id, Img, Nome, Price, Ammount], function(err) {
        if (err) {
            db.run(UpdateAmmount, [Id]);
        } else {
            console.log("Funfou");
        }
    });}
        catch(err)
        {
            console.log(err);
        }
        console.log("Redirect Agora");
        Thingy.redirect("/Carrinho.html");
});

// -------------- Carrinho Page ----------------\\
router.get("/api/carrinho", async (ctx) => {

  await new Promise((resolve, reject) => {
    db.all("SELECT * FROM carrinho", [], (err, rows) => {
        ctx.body = rows;
        resolve();
      }
    );
  });
});

// -------------- Completar Compra ----------------\\
router.post("/Complete", async (thingy) => {
    console.log("Compra");

    const deletequery = `
        DELETE FROM carrinho
    `;

    try{
        await db.run(deletequery, [], function(err) {
            console.log("Compra Feita");
            if (err) {
                console.log("Nao Funfou")
                } 
        else {
            console.log("Funfou");
        }
    });}
    catch(err){
        console.log(err);
    }
        console.log("Redirect Agora");
        thingy.redirect("/CompraSucess.html");
});


//------------------- Router,LocalHost ---------------------\\
app.use(router.routes()).use(router.allowedMethods())

const PORT = 8007
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})
























































