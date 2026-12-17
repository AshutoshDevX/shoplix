import cloudinary from "../config/cloudinary.js";
import { db } from "../config/db.js";
import path from 'path';


export const getProducts = async(req,res)=>{
    try{
        const result = await db.all('select * from products')
        res.json(result)
    }catch(err){
        console.error(err)
        res.status(500).json({message: "Internal server error!"})
    }
}


export const getProductById = async(req,res)=>{
    try{
        const { id } = req.params;

        // Validate ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }   

        const product = await db.get('select * from products where id=?',[id])

        if(!product){
            return res.statu(404).json({
                success:false,
                message: "Product not found"
            })
        }

        res.json({
            success: true, 
            data: product
        })

    }catch(err){
        console.error(err)
        res.status(500).json({message:"Internal server error!"})
    }
}

export const createProduct = async (req, res) => {

    try {
        const { name, description, price, category, stock } = req.body;

        if (!name || !description || !price || !category || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (Number(price) <= 0 || !Number.isFinite(Number(price))) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid positive number"
            });
        }

        if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative integer"
            }); 
        }
        
        let imageUrl = '';
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path)
            imageUrl = result.secure_url;
        }
        
        const savedProduct = await db.run(`
            insert into products(name,description,price,category,stock,image)
            values(?,?,?,?,?,?)
            `,[name,description,price,category,stock,imageUrl])

        res.json(savedProduct)
        
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Internal server error!"})
    }

}



export const updateProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock } = req.body;

        // Check whether product exists
        const product = await db.get(
            'SELECT * FROM products WHERE id = ?',
            [req.params.id]
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found!"
            });
        }

        // Validate only provided fields
        if (price !== undefined) {
            if (
                price === '' ||
                !Number.isFinite(Number(price)) ||
                Number(price) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Price must be a valid positive number"
                });
            }
        }

        if (stock !== undefined) {
            if (
                stock === '' ||
                !Number.isInteger(Number(stock)) ||
                Number(stock) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Stock must be a non-negative integer"
                });
            }
        }

        // Handle image upload
        let imageUrl = product.image;

        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path);
            imageUrl = result.secure_url;
        }

        // Update product
        await db.run(
            `UPDATE products SET
                name = ?,
                description = ?,
                price = ?,
                category = ?,
                stock = ?,
                image = ?
            WHERE id = ?`,
            [
                name ?? product.name,
                description ?? product.description,
                price !== undefined ? Number(price) : product.price,
                category ?? product.category,
                stock !== undefined ? Number(stock) : product.stock,
                imageUrl,
                req.params.id
            ]
        );

        // Fetch updated product
        const updatedProduct = await db.get(
            'SELECT * FROM products WHERE id = ?',
            [req.params.id]
        );

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product: updatedProduct
        });

    } catch (err) {
        console.error("Update product error:", err);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};





export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await db.get(
            'SELECT * FROM products WHERE id = ?',
            [id]
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found!"
            });
        }

        await db.run(
            'DELETE FROM products WHERE id = ?',
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (err) {
        console.error("Delete product error:", err);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
