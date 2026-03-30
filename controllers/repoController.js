const mongoose = require("mongoose");
const Repository = require("../models/repoModel.js");
const User = require("../models/userModel.js");
const Issue = require("../models/issueModel.js");

const createRepository = async (req,res)=>{
    const {owner, name, issues ,content, description,visibility } = req.body;

    try{
        if(!name){
            return  res.status(400).json({message:"Repository name is required!"});
        }

        if(!mongoose.Types.ObjectId.isValid(owner)){
            return  res.status(400).json({message:"Invalid user Id!"});
        }
       
        
        const newRepository = new Repository({
            name,
            description,
            visibility,
            owner,
            content,
            issues
        });

        const result = await newRepository.save();
        res.status(201).json({
            message: "Repository created!",
            repositoryID : result._id
        })
    } catch (err){
        console.error("Error during login: ", err.message);
        res.status(500).send("Server error!");

    }

    res.send("Repo created!");
};

const getAllRepository = async (req,res)=>{
    try{
        const repositories = await Repository.find({}).populate("owner").populate("issues");
        res.json(repositories);

    } catch (err){
        console.error("Error during fetching repositories: ", err.message);
        res.status(500).send("Server error!");

    }
   
};

const fetchRepositoryById = async (req,res)=>{
    const {id } = req.params;
    try{
        const repository = await Repository.find({_id: id}).populate("owner").populate("issues");
        res.json(repository);

    } catch (err){
        console.error("Error during fetching repositories Details: ", err.message);
        res.status(500).send("Server error!");

    }
   
};

const fetchRepositoryByName = async (req,res)=>{
    const {name} = req.params;
    try{
        const repository = await Repository.find({name}).populate("owner").populate("issues");
        res.json(repository);

    } catch (err){
        console.error("Error during fetching repositories Details: ", err.message);
        res.status(500).send("Server error!");

    }
   
};

const fetchRepositoriesForCurrentUser = async (req,res)=>{
    console.log(req.params);
    const userID  = req.params.userID;
    try{
        const repositories = await Repository.find({owner: userID});
        
        if(!repositories || repositories.length == 0){
            return  res.json([]);
        }

        res.json(repositories);

    } catch (err){
        console.error("Error during fetching user repositories : ", err.message);
        res.status(500).send("Server error!");

    }
   
};

const updateRepositoryById = async (req,res)=>{
    const {id} = req.params;
    const { content , description } = req.body;

    try{
        const repository = await Repository.findById(id);
        
        if(!repository){
            return  res.status(400).json({message:"Repository not found!"});
        }
        repository.content.push(contnet);
        repository.description = description;
        
        const updatedRepository = await repository.save();

        
        res.json({
            message: "Repository updated successfully",
            repository: updatedRepository,
        });

    } catch (err){
        console.error("Error during fetching user repositories : ", err.message);
        res.status(500).send("Server error!");

    }
};

const toggleVisibilityById = async (req,res)=>{
    const {id} = req.params;

    try{
        const repository = await Repository.findById(id);
        
        if(!repository){
            return  res.status(400).json({message:"Repository not found!"});
        }
        repository.visibility =!repository.visibility
        
        const updatedRepository = await repository.save();

        
        res.json({
            message: "Repository visibility toggled successfully",
            repository: updatedRepository,
        });

    } catch (err){
        console.error("Error during toggling visibility : ", err.message);
        res.status(500).send("Server error!");

    }
};

const deleteRepositoryById = async (req,res)=>{
     const {id} = req.params;

    try{
        const repository = await Repository.findByIdAndDelete(id);
        
        if(!repository){
            return  res.status(400).json({message:"Repository not found!"});
        }
       
        
        res.json({
            message: "Repository deleted successfully",
        });

    } catch (err){
        console.error("Error during toggling visibility : ", err.message);
        res.status(500).send("Server error!");

    }
};


module.exports ={
    createRepository,
    getAllRepository,
    fetchRepositoryById,
    fetchRepositoryByName,
    fetchRepositoriesForCurrentUser,
    updateRepositoryById,
    deleteRepositoryById,
    toggleVisibilityById
};