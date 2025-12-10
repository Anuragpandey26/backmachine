import express from 'express'
const app = express();

app.use(express.json());
const Port =3000;
let product=[]
let nextid=1;

app.get ("/" , (req ,res) => { res.json({ message: "welcome the rest api "})});

app.post('/api/product' ,(req,res) => {
 const {name,price,cat}=req.body;
 if (!name||!price||!cat){
    return res.status(400).json({message:'all details are  required'})
 }
 const Product = product.find(p => p.name===name);
 if (Product){
    return res.status(400).json({message:"product already register"})
 }
  const NewProduct = {id:nextid ++ ,name,price,cat};
  product.push(NewProduct);
  res.status(201).json({message:"product created successfully", data:NewProduct})
});
app.get ('/api/product' ,(req,res) => {
    res.json({message:"All product" , data :product});
});
app.get ('/api/product/:id' ,(req,res) => {
     const id = parseInt(req.params.id)
     if(isNaN(id)){
        return res.status(400).json({message:"the id is invalid"});
     }
     const pro = product.find(p => p.id===id)
     if(!pro){
        return res.status(400).json({message:"the product is not found"})
     }
     res.status(200).json({message:"the product is revt.",data:pro})
});
app.put ('/api/product/:id' ,(req,res) => {
     const id = parseInt(req.params.id)
     if(isNaN(id)){
        return res.status(400).json({message:"the id is invalid"});
     }
     const pro = product.find(p => p.id===id)
     if(!pro){
        return res.status(404).json({message:"the product is not found"})
     }
     if (name) pro.name=name;
     if (price) pro.price=price;
     if (cat) pro.cat=cat;
     res.status(200).json({message:"the product is updated",data:pro})
});
app.delete ('/api/product/:id' ,(req,res) => {
     const id = parseInt(req.params.id)
     if(isNaN(id)){
        return res.status(400).json({message:"the id is invalid"});
     }
     const pro = product.findIndex(p => p.id===id)
     if(pro===-1){
        return res.status(400).json({message:"the product is not found"})
     }
      const deleteProduct= product.splice(pro,1)[0];
     res.status(200).json({message:"the product is delete",data:deleteProduct})
});

app.listen(Port , () => { console.log(`server is running on the ${Port}`)});
// GET /api/products?page=1&limit=10
app.get('/api/products', (req, res) => {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 10;

  const start = (page - 1) * limit;
  const end = start + limit;

  const paginated = products.slice(start, end);

  res.json({
    page,
    limit,
    total: products.length,
    totalPages: Math.ceil(products.length / limit),
    data: paginated
  });
});

