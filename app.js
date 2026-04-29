const express = require("express")
const mysql = require("mysql2")
const Sentiment = require("sentiment")
const sentiment = new Sentiment()
const fs = require("fs")
const app = express()
const port = 5000
const path = require("path")
app.use(express.static("public"))
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Aanya",
    database: "Grocery_Store"
})
db.connect((err)=>{
    if(err){
        console.error("There is an error in the database connection process")
    }
    else{
        console.log("Database connected successfully")
    }
})
app.get("/",(req,res)=>{
    res.sendFile(path.join(__dirname, "public", "landing.html"))
})
app.get("/home",(req,res)=>{
    res.sendFile(path.join(__dirname, "public", "home.html"))
})
app.get("/products",(req,res)=>{
    db.query("select * from Products",(err,results)=>{
        if(err){
            console.error("There is an error in selecting the data from the MYSQL dataset.")
        }
        console.log(results)
        let product = `<html>
        <head>
        <title>PRODUCTS PAGE</title>
        <style>
        .container{
        space-evenly: justify-content;
        }
        .card{
        margin: 20px;
        }
        </style>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@4.6.2/dist/css/bootstrap.min.css">
  <script src="https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.slim.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/popper.js@1.16.1/dist/umd/popper.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@4.6.2/dist/js/bootstrap.bundle.min.js"></script>
        </head>
        <body style="background-color: lightblue;">
        <center>
        <h1> Our Products </h1>`
        for(let i = 0; i<results.length; i++){
            let item = results[i]
            product+= `<div class="container">
            <div class="card" style="width:600px">
  <img class="card-img-top" src="https://hips.hearstapps.com/hmg-prod/images/option-8-66aa6baf4643f.jpg?crop=0.502xw:1.00xh;0.240xw,0&resize=640:*" alt="value" width="300px" height="300px">
  <div class="card-body">
    <h4 class="card-title">${item.prod_name}</h4>
    <p class="card-text">${item.descr}</p>
  </div>
</div>
</div>`}
            product+= `
            </center>
            </body>
            </html>`
            res.send(product)
        })
    })
app.get("/contact",(req,res)=>{
    res.sendFile(path.join(__dirname, "public", "contact.html"))
})
app.use(express.urlencoded({extended:true}))
app.post("/contact", (req,res)=>{
    const {user_name, email, message} = req.body
    const result = sentiment.analyze(message)
    let mode = "Neutral" 
    if(result.score>0){
        mode = "Positive"
    }
    else{
        mode = "Negative"
    }
    const sql = "insert into Contact_Messages (user_name, email, message, sentiment) values (?,?,?,?)"
    db.query(sql,[user_name,email,message,mode],(err)=>{
        let html = fs.readFileSync("./public/contact.html", "utf-8")
        if(err){
            html = html.replace(`<div id="message-box"></div>`,
                `<div class="alert alert-danger"><p>Error in sending the Message</p></div>`)
        }
        else{
            html = html.replace(`<div id="message-box"></div>`,
                `<div class="alert alert-success"><p>Message Sent : Sentiment : ${mode}</p></div>`)
        }
        res.send(html)
    })
})
app.listen(port, ()=>{
    console.log("The server is running")
})