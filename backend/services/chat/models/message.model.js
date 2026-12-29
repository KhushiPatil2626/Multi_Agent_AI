import mongoose from "mongoose"
const fileSchema = mongoose.Schema({
    name : String,
    content : String,
},{_id : false});

const artifactSchema = mongoose.Schema({
    id : Number,
    type : String,
    files : [fileSchema]
},{_id : false})

const attachmentSchema = mongoose.Schema({
    name : String,
    contentType : String,
    size : Number,
},{_id : false})

const messageSchema = new mongoose.Schema({
    conversationId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Conversation"
    },
    role : {
        type : String,
        enum : ["user","assistant"],
    },
    content : String,
    images : [String],
    attachments : [attachmentSchema],
    artifacts : [artifactSchema],

},{timestamps : true})

const Message = mongoose.model("Message",messageSchema);
export default Message;