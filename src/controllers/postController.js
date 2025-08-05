const mongoose= require('mongoose')

let postModel = require('../models/postModel');



const isValid = function(value){
    if(typeof value === 'undefined'|| value ===  null) return false
    if(typeof value=== 'string' && value.trim().length ===0) return false
    return true;
  }
  
  const isValidObjectId = function(ObjectId){
      return mongoose.Types.ObjectId.isValid(ObjectId)
  }

  const isValidRequestBody= function (requestBody){
    return Object.keys(requestBody).length>0
  }
  


let createPost = async function (req, res) {

    try {
        const requestBody = req.body;
 
        if(!isValidRequestBody(requestBody)){
            res.status(400).send({status:false,message:'invalid request parameter. Please provide blog details'})
            return
          }

          const { title, content } = requestBody;
    const authorId = req.user && req.user._id;

if (!isValid(title)) {
  return res.status(400).send({ status: false, message: 'Blog title is required' });
}

if (!isValid(content)) {
  return res.status(400).send({ status: false, message: 'Blog content is required' });
}

if (!isValid(authorId)) {
  return res.status(400).send({ status: false, message: 'Author ID is required' });
}

if (!isValidObjectId(authorId)) {
  return res.status(400).send({ status: false, message: `${authorId} is not a valid ObjectId` });
}

const blogData = { title, content, authorId };

const newBlog = await postModel.create(blogData)
        res.status(201).send({status:true,message: 'new blog created successfully', data:newBlog})
          }  catch (error) {
        res.status(500).send({ status: false, message: error.message })
    }

};

module.exports.createPost = createPost;

//--------------------------------------------------------------------------

const getAllPosts = async function (req, res) {

    try {

        const filterQuery = {isDeleted:false, deletedAt:null,isPublished:true}
        
        const blogs = await postModel.find(filterQuery)
            console.log("All blogs from DB:", blogs);
        if(Array.isArray(blogs)&&blogs.length===0) {
            res.status(404).send({status:false,message: "no such blog found"})
            return
        }
        res.status(200).send({status:true,message:'Blog List', data:blogs})

    }
    catch (err) {
        console.log(err)
        res.status(500).send({ status: "failed", message: err.message })
    }

}

module.exports.getAllPosts = getAllPosts;



//-------------------------------------------------------------------------------------------


const getPostById = async function (req, res) {
  try {
    const postId = req.params.postId;

    if (!isValidObjectId(postId)) {
      return res.status(400).send({ status: false, message: "Invalid post ID" });
    }

    const post = await postModel.findOne({
      _id: postId,
      isDeleted: false,
      deletedAt: null,
      isPublished: true
    });

    if (!post) {
      return res.status(404).send({ status: false, message: "Blog not found" });
    }

    res.status(200).send({
      status: true,
      message: "Blog fetched successfully",
      data: post
    });

  } catch (err) {
    console.error(err);
    res.status(500).send({ status: false, message: err.message });
  }
};

module.exports.getPostById = getPostById;


//--------------------------------------------------------------------
const updatePost = async function (req, res) {
    try{
            const requestBody = req.body
            const params = req.params
            const blogId = params.blogId
            const authorIdFromToken= req.authorId

            // validation starts
            if(!isValidObjectId(blogId)){
                res.status(400).send({status:false,message:`${blogId} is not a valid blog id`})
                return
            }
            if(!isValidObjectId(authorIdFromToken)){
                res.status(400).send({status:false,message:`${authorIdFromToken} is not a valid token id`})
                return
            }

            const blog = await postModel.findOne({_id:blogId,isDeleted:false,deletedAt:null})

            if(!blog){
                res.status(404).send({status:false,message:'Blog not found'})
                return
            }

            if(blog.authorId.toString() !== authorIdFromToken){
                res.status(401).send({status:false,message:'unauthorised access! owner info does not match'});
                return
            }
            if(!isValidRequestBody(requestBody)){
                res.status(200).send({status:true,message:'no parameter passed Blog unmodified',data:blog})
                return
            }


            const updatedBlog = await postModel.findOneAndUpdate({_id:blogId}, updateBlogData, {new:true})
            res.status(200).send({status:true,message:'blog updated successfully', data: updatedBlog});


            }catch (err) {
        res.status(500).send({status: false, message: err.message });
    }
}

module.exports.updatePost = updatePost;

//-------------------------------------------------------------------------------------


const deletePostByID = async function (req, res) {
    try {
        
        const blogId = req.params.blogId
        
         const authorIdFromToken = req.authorId;

         if (!isValidObjectId(blogId)) {
      return res.status(400).send({ status: false, message: "Invalid blog ID" });
    }

    // Find blog
    const blog = await blogModel.findOne({ _id: blogId });

    if (!blog) {
      return res.status(404).send({ status: false, message: "Blog not found" });
    }

    // Check if already deleted
    if (blog.isDeleted) {
      return res.status(400).send({ status: false, message: "Blog is already deleted" });
    }

    // Authorization check
    if (blog.authorId.toString() !== authorIdFromToken) {
      return res.status(401).send({
        status: false,
        message: "Unauthorized: only the blog owner can delete this blog"
      });
    }


        await postModel.findOneAndUpdate({ _id: blogId }, { $set: { isDeleted: true, deletedAt:  Date.now() } })
        res.status(200).send({ status: true, message: "Blog deleted successfully" })
    } catch (error) {
        res.status(500).send({ status: false, message: error.message });
    }
}


module.exports.deletePostByID = deletePostByID;
