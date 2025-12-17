//rate limiter 
import express from 'express';
const app1= express();
const port1= 3000;
let request =0;
let lastRest=Date.now();
app1.get('/RateLimit',(req,res)=>{
  if(Date.now()-lastRest>60000){
     request=0
     lastRest=Date.now()
  }
  request++
  if(request>5){
    return res.status(429).json({
        message:"too many request"
    })
  }
  return res.status(200).json({
    message:"the number of request",
    requestCount:request
  })
})
app1.listen(port1, () => console.log(`Server on http://localhost:${port}`));


// page refresh 
import express from'express'
const app2 = express();
app2.use(express.json())
let counter = 0;
const port2= 3000;
app2.get('/api/visit',(req,res) =>{
    counter+=1
    res.status(200).json({message:`the page is refresh ${ counter}`})
})
app2.listen(port2 ,() => {
    console.log(`the server is running on the port number ${port}`)
})