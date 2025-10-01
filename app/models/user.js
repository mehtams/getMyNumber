// app/models/user.js
// load the things we need
var mongoose = require('mongoose');
var bcrypt   = require('bcrypt-nodejs');

//var userImages = new mongoose.Schema({ imagePath: 'String'});
var userInterest = new mongoose.Schema({ name: 'String', subIntrests : [String] });
var userRequest = new mongoose.Schema({ targetUser: 'String', date : 'String' });
var sharedRequest = new mongoose.Schema({ targetUser: 'String', date : 'String' });
// define the schema for our user model
var userSchema = mongoose.Schema({

    userInfo            : {
		emailId     : String,
		password	  : String,
		firstName	: String,
		lastName	: String,
		mobileNumber : String,
		gender		: String,
		aboutMe		: String,
		status		: String,
		profilePhoto : String,
		longitude 	: String,
		latitude	: String
    },
	images : [String],
	interests : [userInterest],
	account	: { 
			accountType: String, 
			accountEmailAddress : String, 
			accountPassword : String
			},
	userRequests : [userRequest],
	sharedRequests : [sharedRequest]
});

// methods ======================
// generating a hash
userSchema.methods.generateHash = function(password) {
    return bcrypt.hashSync(password, bcrypt.genSaltSync(8), null);
};

// checking if password is valid
userSchema.methods.validPassword = function(password) {
    return bcrypt.compareSync(password, this.userInfo.password);
};

userSchema.methods.generateAccountPassword = function(accountpassword) {
    return bcrypt.hashSync(accountpassword, bcrypt.genSaltSync(8), null);
};

// checking if password is valid
userSchema.methods.validateAccountPassword = function(accountpassword) {
    return bcrypt.compareSync(accountpassword, this.account.accountPassword);
};

// create the model for users and expose it to our app
module.exports = mongoose.model('User', userSchema);

