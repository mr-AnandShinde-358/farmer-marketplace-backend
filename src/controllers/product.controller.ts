import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiResponse } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import { AuthenticatedRequest } from "../types/auth.interface";
import { createProductSchema, updateProductSchema } from "../schema/product.schema";
import * as productService from "../services/product.services";
import { uploadProductImages, deleteProductImages } from "../services/imagekit.service";
import type { CreateProductBody, ProductImage, UpdateProductBody } from "../schema/product.schema";
import { IImage } from "../models/product.model";
import { generateProductDescription } from "../services/gemini.service";

// create products

export const createProductController = catchAsync(
    async (req: Request, res: Response) => {
        console.log("data recived is api function",req.body)
        // const authReq = req as AuthenticatedRequest;
        if(!req.user) throw new ApiError("user not avaible",404) 
        const farmerId = req.user._id.toString();
        // const files = req.files as MulterFile[];
        const files = (req.files ?? []) as any[];
        if (!files || files.length === 0) {
            throw new ApiError("At least one product image is required", 400,);
        }

        // Upload images to ImageKit
        const uploadedImages = await uploadProductImages(files);

        console.log("after. uploading images",uploadedImages)
        console.log("after. req in body",req.body)

        // Create product with image URLs
        const product = await productService.createProduct(
            farmerId,
            req.body,
            uploadedImages
        );

        res
            .status(201)
            .json(new ApiResponse(201, product, "Product created successfully"));
    }
);


// update products

export const updateProductController = catchAsync(
    async (req: Request, res: Response) => {
        //  const authReq = req as AuthenticatedRequest; // ← andar cast
   
        const farmerId = req.user!._id.toString();
        const productId = req.params.id;
        console.log("product id",productId)
        // const files = (req.files?[]) as any[];
        const files = (req.files ?? []) as any[];
        let newImages: ProductImage[] = [];

        if (files && files.length > 0) {
            newImages = await uploadProductImages(files);
        }

        const product = await productService.updateProduct(
            productId!,
            farmerId,
            { body: req.body } as UpdateProductBody,
            newImages
        )

        if (!product) throw new ApiError("Product not found", 404)

        res
            .status(200)
            .json(
                new ApiResponse(200, product, "Product updated successfully")
            )
    }
)


// Delete Product

export const deleteProductController = catchAsync(
    async (req: Request, res: Response) => {
        // const authReq = req as AuthenticatedRequest; // ← andar cast
        
        const farmerId = req.user!._id.toString();
        const productId  = req.params.id;
        if (!productId) throw new ApiError("Product id not found", 404)

        const { deletedProduct } = await productService.deleteProductById(productId, farmerId);

        if (!deletedProduct) throw new ApiError("Product not found", 404)

        // Delete images from Imagekit

        // Delete images from ImageKit
        const fileIds = deletedProduct.images.map(
            (img: { fileId: string }) => img.fileId
        );
        await deleteProductImages(fileIds)

        res
            .status(200)
            .json(new ApiResponse(200, null, "Product deleted successfully"));
    }



)

// getMyProducts-farmers

export const getMyProducts = catchAsync(
    async(req:
        Request,res:Response)=>{
        const page = Number(req.query.page)||1;
        const limit = Number(req.query.limit)|| 10;

        // const authReq = req as unknown as AuthenticatedRequest; // ← andar cast
    
        const products = await productService.getMyProducts(
            req.user!._id.toString(),
            page,
            limit
        );

        res.json(
            new ApiResponse(200,products,"Products fetched")
        )
    }
)

//getAllProducts

export const getAllProducts = catchAsync(
    async(req:Request,res:Response)=>{
        const {
            category,minPrice,maxPrice,state,search,page,limit
        }= req.query;

        const filters = {
            ...(category && {category:category as string}),
            ...(state && {state:state as string}),
            ...(search && {search:search as string}),
            ...(minPrice && {minPrice:Number(minPrice)}),
            ...(maxPrice && {maxPrice:Number(maxPrice)})
            
        }

        const products = await productService.getAllProducts(
            filters,
            Number(page)||1,
            Number(limit)||10
        )
        
        res.json(new ApiResponse(200,products,"product fetched"))
    }
)

//getProduct

export const getProduct = catchAsync(
    async(req:Request,res:Response)=>{

        const product = await productService.getProductById(req.params.id!)

        if(!product) throw new ApiError("Product not found",404);

        res.json(
            new ApiResponse(200,product,"Product fetched")
        )
    }
);




export const updateProductStatus = catchAsync(
    async(req:Request,res:Response)=>{
        if(!req.user) throw new ApiError("user not found",404)
      const { status } = req.body;
        
        const product = await productService.updateProductStatus(
            req.params.id!,
            req.user._id.toString(),
            status,
            req.user.role
        )

        res.json(
            new ApiResponse(
                200,
                product,
                "Product status updated"
            )
        )

    }
)



export const generateDescription = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { productName } = req.body;
    // console.log("backend called",productName)

    // Validation
    if (!productName || typeof productName !== 'string') {
      res.status(400).json({ error: 'Product name required' });
      return;
    }

    if (productName.trim().length === 0) {
      res.status(400).json({ error: 'Product name cannot be empty' });
      return;
    }

    // Generate description
    const description = await generateProductDescription(productName);

    res.json({ description });
  } catch (error) {
    console.error('Generate description error:', error);
    res.status(500).json({ error: 'Failed to generate description' });
  }
};
