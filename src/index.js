const express = require("express")
const path = require("path")
const app = express()
let multer = require('multer')
const bcrypt = require('bcrypt');
//const jwt = require('jsonwebtoken');
const jwt = require('jsonwebtoken')
var methodOverride = require('method-override')
const nodemailer = require('nodemailer');
var flash = require('connect-flash')
var session = require('express-session');
app.use(express.urlencoded({extended:true}));
app.use(session ({ 
                  secret: 'nodejs',
                  resave: false, 
                  saveUninitialized: true}));
//const ejsLint = require('ejs-lint');

const LogInCollection = require("./logindb")
const LogInCollection2 = require("./adminddb")
const feedbackCollection = require("./feedbackdb")
const defaultpackage = require("./defaultpackagesdb")
const {packageBookingCollection,busBookingCollection} = require("./packagebookingdb")
const { default: mongoose } = require("mongoose")

const port = process.env.PORT || 3000
const transporter = nodemailer.createTransport({
    service: 'gmail', // or use SMTP config
    auth: {
      user: 'traveltouristbus348@gmail.com',
      pass: 'kxkfslzmosjnnlxp' // use app password if 2FA is on
    }
  });
app.use(express.json())
app.use(flash());
app.use(methodOverride('_method'))
app.use(express.urlencoded({ extended: false }))
app.use((req,res, next)=>{
    res.locals.sucess= req.flash('sucess'),
    res.locals.err = req.flash('err')
    next()
})

const tempelatePath = path.join(__dirname, '../templates')
const publicPath = path.join(__dirname, '../public')
//console.log(publicPath);

app.set('view engine', 'ejs')


app.set('views', tempelatePath)

app.use(express.static(publicPath))


let storage = multer.diskStorage({
    destination:'./public/payments', //directory (folder) setting
    filename:(req, file, cb)=>{
        cb(null, Date.now()+file.originalname) // file name setting
    }
})
let upload = multer({
    storage: storage,
    fileFilter:(req, file, cb)=>{
     if(
         file.mimetype == 'image/jpeg' ||
         file.mimetype == 'image/jpg' ||
         file.mimetype == 'image/png' ||
         file.mimetype == 'image/gif'
 
     ){
         cb(null, true)
     }
     else{
         cb(null, false);
         cb(new Error('Only jpeg,  jpg , png, and gif Image allow'))
     }
    }
 })



app.get('/signup', (req, res) => {
    res.render('signup',{ messages: req.flash()})
})
 app.get('/admLogin', (req, res) => {
    const error = req.session.error;
    req.session.error = null;
   res.render('admLogin',{error})
   
})
app.get('/admLogin/:id',async (req, res) => {
    const cancel = req.query.cancel === 'true';
    const profiles = await LogInCollection.find({});
    const package = await packageBookingCollection.find({});
    const bus = await busBookingCollection.find({});
    const feedback = await feedbackCollection.find({});
    const pack = await defaultpackage.find({});
    res.status(201).render("admin", {  details:profiles,package:package,feedback:feedback,pack:pack,bus:bus,cancel })
   
    })
app.get('/admin/Packages',async (req,res) => {
    const cancel = req.query.cancel === 'true';
    const package = await packageBookingCollection.find({});
    res.render('admin_packages',{package:package,cancel})
})
app.get('/login/users',async (req,res) =>{
    const deleteuserfield = req.query.deleteuserfield === 'true';
    const edituser = req.query.edituser === 'true';
    const profiles = await LogInCollection.find({});
    res.render('login_users', {details:profiles,deleteuserfield,edituser})
})
app.get('/', (req, res) => {
    res.render('home')

})
app.get('/login', (req, res) => {
    const error = req.session.error;
    req.session.error = null;
    res.render('login',{error})
})
app.get('/account/:id',async (req, res) => {
 
     const success = req.query.success === 'true';
     const feedback = req.query.feedback === 'true';
     const check = await LogInCollection.findOne({ phone: req.params.id })
     const token = jwt.sign({ userId: check._id }, 'secret_key');
     const check1 = await defaultpackage.find({})
     res.render('account',{  details:check,package:check1,token:token,success,feedback})
})

app.get('/bus_booking/:id', async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    res.render('bus_booking',{details:check})
})

app.get('/:di/package_booking/:id', async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    const pack = await defaultpackage.findOne({ name: req.params.di})
    res.render('package_booking',{details:check,pack:pack})
   
})
app.get('/package1/:id',async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    const pack = await defaultpackage.findOne({ name:"package1"})
    res.render('package1',{details:check,pack:pack})
})
app.get('/package2/:id',async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    const pack = await defaultpackage.findOne({ name:"package2"})
     if (!pack) {
        return res.send("Package not found");
    }
    res.render('package2',{details:check,pack})
})
app.get('/package3/:id',async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    const pack = await defaultpackage.findOne({ name:"package3"})
    res.render('package3',{details:check,pack})
})
app.get('/package4/:id',async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    const pack = await defaultpackage.findOne({ name:"package4"})
    res.render('package4',{details:check,pack})
})
app.get('/package5/:id',async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    const pack = await defaultpackage.findOne({ name:"package5"})
    res.render('package5',{details:check,pack})
})
app.get('/bus_booking', (req, res) => {
    res.render('bus_booking')
})
app.get('/contact_us/:id', async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    res.render('contact_us',{details:check})
})
app.get('/mypage/:id',async (req,res,next) =>{
    const cancel = req.query.cancel === 'true';
    const check = await LogInCollection.findOne({ phone: req.params.id })
    const bus = await busBookingCollection.find({ email: check.email }) 
    const package = await packageBookingCollection.find({email: check.email});
    res.render('mypage',{details:check,package:package,bus:bus,cancel})
})
app.get('/edit/:id', async (req, res) => {
    const check = await LogInCollection.findOne({ phone: req.params.id })
    res.render('user_edit',{details:check})
})
app.get('/package/edit/:id', async (req, res) => {
    const check = await defaultpackage.findOne({ name: req.params.id })
    res.render('package_edit',{details:check})
})
app.get('/package/delete/:di', async (req, res) => {
  
    const check = await packageBookingCollection.findOne({ _id: req.params.di })
    res.render('package_delete',{details:check})
})
app.get('/package/deleteuser/:di', async (req, res) => {
    const check = await packageBookingCollection.findOne({ _id: req.params.di })
    res.render('package_deleteuser',{details:check})
})
app.get('/user/delete/:di', async (req, res) => {
    const check = await LogInCollection.findOne({ _id: req.params.di })
    res.render('user_delete',{details:check})
})
app.get('/bus/delete/:id', async (req, res) => {
    const check = await busBookingCollection.findOne({ _id: req.params.id })
    res.render('bus_delete',{details:check})
})
app.get('/bus/deleteuser/:id', async (req, res) => {
    const check = await busBookingCollection.findOne({ _id: req.params.id })
    res.render('bus_deleteuser',{details:check})
})



mongoose.connect('mongodb://0.0.0.0:27017/LoginFormPractice')
.then(() =>{
    console.log('mongoose connected');
})
.catch((e) =>{
    console.log('failed');
})


app.post('/signup', async (req, res) => {

    const data = {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        password: await bcrypt.hash(req.body.password, 10) 
       
    }
    const checking = await LogInCollection.findOne({ email: req.body.email })

   try{
    if (checking) {
        req.flash("error","user details already exists")
        res.redirect('/signup')
    }
    else{
        await LogInCollection.insertMany([data])
        res.status(201).render("home", {
            naming: req.body.email
        })
    }
   }
   catch{
    req.flash("error","wrong input")
        res.redirect('/signup')
   } 
})

app.post('/login', async (req, res) => {
    const check = await LogInCollection.findOne({ email: req.body.email })
    try {
       
        const validPassword = await bcrypt.compare(req.body.password, check.password);
    //   console.log(validPassword)
        if (!validPassword) {
             req.session.error = "Wrong Password";
             res.redirect('/login')
          }
    else{
        res.redirect(`/account/`+ check.phone);
    } 
}
    
    catch (e) {

        req.session.error = "Invalid Username and Password";
             res.redirect('/login')
        

    }
    
})



app.post('/admLogin', async (req, res) => {

    
      
       
        const check = await LogInCollection2.findOne({ email: req.body.email })
        // console.log('email:'+ check.email)
         try {

        if (check.password === req.body.password &&  check.email === req.body.email)

         {      
                res.redirect('/admLogin/' + check._id )
               
                }
            
        else {
             if(check.email != req.body.email)
            {
             req.session.error = "Cannot find email";
             res.redirect('/admLogin')
            }
           else if(check.password != req.body.password)
            { 
             req.session.error = "Incorrect password";
             res.redirect('/admLogin')
            }     
            
        }
    
    }

      catch (e) {
       req.session.error = "Invalid username and password"
       res.redirect('/admLogin' )
    }
  

})

app.post('/contact_us', async (req, res) => {

    const data = {
        name: req.body.name,
        contact: req.body.contact,
        feedback: req.body.feedback
        
       
    }

   try{
        

        await feedbackCollection.insertMany([data])

}
   catch{
    res.send("wrong inputs")
   }

    res.status(201).redirect("/account/" + req.body.contact  + '?feedback=true')
})


app.post('/package_booking/:id', upload.single('single_input'), async (req, res) => {
  const data = {
    email: req.body.email,
    count: req.body.count,
    place: req.body.place,
    date: req.body.date,
    packname: req.body.packname,
    price: req.body.price,
    amount: req.body.amount,
    picture: req.file.filename,
    trans: req.body.trans  
  };

  const pack = await defaultpackage.findOne({ packname: req.body.packname });
  const check = await LogInCollection.findOne({ email: req.body.email });

  if (!pack) return res.send("Package doesn't exist");
  if (!check) return res.send("User not found");

  try {
    if (pack.packname === req.body.packname && check.email === req.body.email) {
      await packageBookingCollection.insertMany([data]);


      const mailOptions = {
        from: 'traveltouristbus348@gmail.com',
        to: 'traveltouristbus348@gmail.com',
        subject: 'New Package Booking',
        html: `
          <h3>New Package Booking Details</h3>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>Package Name:</strong> ${data.packname}</p>
          <p><strong>Place:</strong> ${data.place}</p>
          <p><strong>Date:</strong> ${data.date}</p>
          <p><strong>Count:</strong> ${data.count}</p>
          <p><strong>Price:</strong> ${data.price}</p>
          <p><strong>Total Amount:</strong> ${data.amount}</p>
          <p><strong>Transaction ID:</strong> ${data.trans}</p>
        `
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error('Package booking email failed:', error);
        } else {
          console.log('Package booking email sent:', info.response);
        }
      });

      req.flash('sucess', 'Booking confirmed');
      return res.redirect('/account/' + check.phone + '?success=true');

    } else {
      return res.send("Invalid package or email");
    }

  } catch (err) {
    console.error("Booking error:", err);
    return res.send("There was an error processing your booking");
  }
});




app.post('/bus_booking/:id', upload.single('single_input'), async (req, res) => {
    const data = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      from: req.body.from,
      destinations: req.body.destinations,
      date: req.body.date,
      seats: req.body.seats,
      days: req.body.days,
      amount: req.body.amount,
      picture: req.file.filename,
      trans: req.body.trans
    };
  
    try {
      await busBookingCollection.insertMany([data]);
  
      // SEND EMAIL TO ADMIN
      const mailOptions = {
        from: 'traveltouristbus348@gmail.com',
        to: 'traveltouristbus348@gmail.com',
        subject: 'New Bus Booking',
        html: `
          <h3>New Bus Booking Received</h3>
          <p><strong>Name:</strong> ${data.name}</p>
          <p><strong>Email:</strong> ${data.email}</p>
          <p><strong>Phone:</strong> ${data.phone}</p>
          <p><strong>From:</strong> ${data.from}</p>
          <p><strong>To:</strong> ${data.destinations}</p>
          <p><strong>Date:</strong> ${data.date}</p>
          <p><strong>Seats:</strong> ${data.seats}</p>
          <p><strong>Days:</strong> ${data.days}</p>
          <p><strong>Amount:</strong> ${data.amount}</p>
          <p><strong>Transaction ID:</strong> ${data.trans}</p>
        `
      };
  
      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error('Email sending failed:', error);
        } else {
          console.log('Admin email sent:', info.response);
        }
      });
  
      res.redirect('/account/' + req.body.phone + '?success=true');
  
    } catch (err) {
      console.error("Error booking or sending email:", err);
      res.send("There was an error processing your request.");
    }
  });
  



app.put("/mypage/:id", async (req, res) => {   
            
         LogInCollection.updateOne({phone:req.params.id},{
             $set:{
                        name:req.body.name,
                        email:req.body.email,
                        phone:req.body.phone
                    }
                })
                .then(async(x)=>{
                  
                      res.redirect('/')
                }) 
                .catch((y)=>{
                    console.log(y)
                })
})

app.put("/edit/:id", async (req, res) => {   
            
    LogInCollection.updateOne({phone:req.params.id},{
        $set:{
                   name:req.body.name,
                   email:req.body.email,
                   phone:req.body.phone
               }
           })
           .then(async(x)=>{
             
                 res.redirect('/login/users' + '?edituser=true' )
           }) 
           .catch((y)=>{
               console.log(y)
           })
})

app.put("/package/edit/:di", async (req, res) => {   
            
    defaultpackage.updateOne({name:req.params.di},{
        $set:{
                   name:req.body.name,
                   packname:req.body.packname,
                   price:req.body.price
               }
           })
           .then(async(x)=>{
             
                 res.redirect('/package/edit/'+ req.body.name)
           }) 
           .catch((y)=>{
               console.log(y)
           })
})

app.delete('/package/delete/:id', async (req, res)=>{
    const check = await LogInCollection2.findOne({ name: "admin" })
   try {
      const deleted = await  packageBookingCollection.findOneAndDelete({ _id: req.params.id });
     

      if (!deleted) {
        return res.send("Booking not found");
      }
  
  
      const mailOptions = {
        from: 'traveltouristbus348@gmail.com',
        to: deleted.email,
        subject: 'Bus Booking Cancelled',
        html: `
           <p>Your booking ticket has been cancelled.</p>
           <p><strong>Email:</strong> ${deleted.email}</p>
          <p><strong>Package Name:</strong> ${deleted.packname}</p>
          <p><strong>Place:</strong> ${deleted.place}</p>
          <p><strong>Date:</strong> ${deleted.date}</p>
          <p><strong>Count:</strong> ${deleted.count}</p>
          <p><strong>Price:</strong> ${deleted.price}</p>
          <p><strong>Total Amount:</strong> ${deleted.amount}</p>
          <p><strong>Transaction ID:</strong> ${deleted.trans}</p>
          <p><strong>Your Payment will be refunded within 24 hours</strong></p>
        `
      };
  
      await transporter.sendMail(mailOptions).catch((err) =>{
        console.error("Failed to send email",err)
      })
  
       res.redirect('/admin/Packages' + '?cancel=true')
    } catch (err) {
      console.error('Error deleting booking:', err);
      res.send("Error deleting the booking");
    }
})
app.delete('/package/deleteuser/:id', async (req, res)=>{
    const check1 = await LogInCollection.findOne({email:req.body.email})
   try {
      const deleted = await  packageBookingCollection.findOneAndDelete({ _id: req.params.id });
     

      if (!deleted) {
        return res.send("Booking not found");
      }
  
  
      const mailOptions = {
        from: 'traveltouristbus348@gmail.com',
        to: 'traveltouristbus348@gmail.com',
        subject: 'Package Booking Deleted',
        html: `
           <p><strong>Email:</strong> ${deleted.email}</p>
          <p><strong>Package Name:</strong> ${deleted.packname}</p>
          <p><strong>Place:</strong> ${deleted.place}</p>
          <p><strong>Date:</strong> ${deleted.date}</p>
          <p><strong>Count:</strong> ${deleted.count}</p>
          <p><strong>Price:</strong> ${deleted.price}</p>
          <p><strong>Total Amount:</strong> ${deleted.amount}</p>
          <p><strong>Transaction ID:</strong> ${deleted.trans}</p>
          
        `
      };
  
      await transporter.sendMail(mailOptions).catch((err) =>{
        console.error("Failed to send email",err)
      })
  
      res.redirect('/mypage/'+ check1.phone + '?cancel=true')
    } catch (err) {
      console.error('Error deleting booking:', err);
      res.send("Error deleting the booking");
    }
})
app.delete('/bus/delete/:id', async (req, res) => {
    const check = await LogInCollection2.findOne({ name: "admin" });
  
    try {
      const deleted = await busBookingCollection.findOneAndDelete({ _id: req.params.id });
     

      if (!deleted) {
        return res.send("Booking not found");
      }
  
  
      const mailOptions = {
        from: 'traveltouristbus348@gmail.com',
        to: deleted.email,
        subject: 'Bus Booking Deleted',
        html: `
          <h3>Hello ${deleted.name},</h3>
          <p>Your booking ticket has been cancelled.</p>
          <p><strong>User Email:</strong> ${deleted.email}</p>
          <p><strong>From:</strong> ${deleted.from}</p>
          <p><strong>To:</strong> ${deleted.destinations}</p>
          <p><strong>Date:</strong> ${deleted.date}</p>
          <p><strong>Amount:</strong> ${deleted.amount}</p>
          <p><strong>Transaction ID:</strong> ${deleted.trans}</p>
          <p><strong>Your Payment will be refunded within 24 hours</strong></p>
        `
      };
  
      await transporter.sendMail(mailOptions).catch((err) =>{
        console.error("Failed to send email",err)
      })
  
      res.redirect('/admLogin/' + check._id + '?cancel=true');
    } catch (err) {
      console.error('Error deleting booking:', err);
      res.send("Error deleting the booking");
    }
  });
  
app.delete('/bus/deleteuser/:id', async (req, res)=>{
    const check1 = await LogInCollection.findOne({email:req.body.email})
    try {
      const deleted = await busBookingCollection.findOneAndDelete({ _id: req.params.id });
     

      if (!deleted) {
        return res.send("Booking not found");
      }
  
  
      const mailOptions = {
        from: 'traveltouristbus348@gmail.com',
        to: 'traveltouristbus348@gmail.com',
        subject: 'Bus Booking Deleted',
        html: `
          <p><strong>User Email:</strong> ${deleted.email}</p>
          <p><strong>From:</strong> ${deleted.from}</p>
          <p><strong>To:</strong> ${deleted.destinations}</p>
          <p><strong>Date:</strong> ${deleted.date}</p>
          <p><strong>Amount:</strong> ${deleted.amount}</p>
          <p><strong>Transaction ID:</strong> ${deleted.trans}</p>
       
        `
      };
  
      await transporter.sendMail(mailOptions).catch((err) =>{
        console.error("Failed to send email",err)
      })
  
      res.redirect('/mypage/'+ check1.phone + '?cancel=true' )
    } catch (err) {
      console.error('Error deleting booking:', err);
      res.send("Error deleting the booking");
    }
})
app.get('/feedback/delete/:id', async (req, res)=>{
    const check = await LogInCollection2.findOne({ name: "admin" })
    await feedbackCollection.deleteOne({_id:req.params.id})
    .then((x)=>{
        req.flash('sucess', 'Your Data has delete')
        
        res.redirect('/admLogin/'+ check._id )
    })
    .catch((y)=>{
        console.log(y)
    })
})
app.delete('/user/delete/:id',async (req, res)=>{
    const check = await LogInCollection2.findOne({ name: "admin" })
    await LogInCollection.deleteOne({_id:req.params.id})
    
    .then((x)=>{
        
        res.redirect('/login/users' + '?deleteuserfield=true' )
    })
    .catch((y)=>{
        console.log(y) 
    }) 
})

app.listen(port, () => {
    console.log('port connected');
})