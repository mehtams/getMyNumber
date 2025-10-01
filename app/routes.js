// app/routes.js
module.exports = function(app) {

var User            = require('../app/models/user');
var Payment            = require('../app/models/payment');

	function createJSONNode(keyStr, valStr, bracket, comma) {
		var returnStr;
		if(valStr == undefined)
			valStr = "";
		if(!bracket){
			returnStr = '"'+keyStr+'" : "'+valStr+'"';
		}
		else{
			returnStr = '"'+keyStr+'" : {'+valStr+'}';
		}
		
		if(comma)
			returnStr = returnStr+',';
		return returnStr
	}
	
	app.post('/getTargetProfileInfo', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.targetEmail}, '-_id interests images', function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						res.json(userData);
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
			
		});
	});
	
	app.post('/uploadImage', function(req, res) {
		var reqBody = req.body;
		var hostname = req.headers.host;
		var datetime = (new Date().toISOString()).replace(/:/g, '_').replace(/\..+/, '');
		var imageLocation = "http://"+hostname+"/images/"+(reqBody.emailId).replace(/\./, '').replace(/\@/, '')+"_"+datetime+".jpeg";
		var imageDiscLocation = "public/images/"+(reqBody.emailId).replace(/\./, '').replace(/\@/, '')+"_"+datetime+".jpeg";
		var base64Data = reqBody.imageData.replace(/^data:image\/png;base64,/, "");
		require("fs").writeFile(imageDiscLocation, base64Data, 'base64', function(err) {
			if(err) {
				  res.json( {error : {code : 1, desc : 'Some technical error while uploading image.'}});
			} else {
				User.find({ 'userInfo.emailId': reqBody.emailId }, function (err, docs) {
					if(err || !docs) {
						  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
					} else {
						if(docs.length > 0){
							var userData = docs[0];
							userData.images.push(imageLocation);
							userData.save(function(err, doc) {
								if(err || !doc) {
								  throw 'Error';
								} else {
								  res.json({status : "success"});
								}   
							});
						}
						else{
							res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
						}
					 }
				});
			}
		});
	});
	
	app.post('/getUserRequests', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId },'-_id -__v userRequests sharedRequests' , function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						//var JSONText= '{ "interests" : '+JSON.stringify(userData.interests)+' }';
						res.json(userData);
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		});
	});
	
/*	getNumber
1: add data in userRequest of source user.
2: add data in sharedRequests of target user.
Get User Number Service
                Request: emailId, targetEmailId
                Response: targetNumber, targetPaymentShared
*/
	app.post('/getNumber', function(req, res) {
		var reqBody = req.body;
		var datetime = new Date();
		User.find({ 'userInfo.emailId': reqBody.targetEmailId }, '-_id -__v', function (err, docs) {	
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data.'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						res.json(JSON.parse('{"userInfo" : {"mobileNumber" : "'+userData.userInfo.mobileNumber+'"}}' ));
						var sharedRequestObject = '{ "targetUser" : "'+reqBody.emailId+'", "date" : "'+datetime +'"}';
						userData.sharedRequests.push(JSON.parse(sharedRequestObject));
						userData.save(function(err, doc) {
							if(err || !doc) {
							  throw 'Error';
							}
						});
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		
		});
		//now save the source user info
		User.find({ 'userInfo.emailId': reqBody.emailId },  function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data.'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						var userRequestObject = '{ "targetUser" : "'+reqBody.targetEmailId+'", "date" : "'+datetime +'"}';
						userData.userRequests.push(JSON.parse(userRequestObject));
						userData.save(function(err, doc) {
							if(err || !doc) {
							  throw 'Error';
							}
						});
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		});
	});
	
	
	app.post('/getPaymentAmountInfo', function(req, res) {
		Payment.find({},  '-_id -__v', function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting paymentr data.'}});
				} else {
					if(docs.length > 0){
						var payment = docs[0];
						res.json(payment);
					}
					else{
						res.json( {error : {code : 3, desc : 'emailId does not exist.'}});
					}
			 }
		});
	});
	 
	app.post('/setPaymentAmountInfo', function(req, res) {
		var reqBody = req.body;
		Payment.find({}, function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting payment data'}});
				} else {
					if(docs.length > 0){
						var payment = docs[0];
						payment.payment.amount = reqBody.payment.amount;
						payment.payment.sharedAmount = reqBody.payment.sharedAmount;
					}
					else{
						var payment = new Payment();
						payment.payment.amount = reqBody.payment.amount;
						payment.payment.sharedAmount = reqBody.payment.sharedAmount;
					}
					payment.save(function(err, doc) {
						if(err || !doc) {
						  throw 'Error';
						} else {
						  res.json({status : "success"});
						}   
					});
			 }
		});
	});
	
	 
	
	app.post('/getDashBoardResult', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						var userIntrests = userData.interests;
						/*Note - below query need to be modified */
						User.find({},'userInfo.emailId userInfo.firstName userInfo.lastName userInfo.aboutMe userInfo.status userInfo.profilePhoto')/*.where('userInfo.emailId').in(['aa@gmail.com', 'bb@gmail.com'])*/.exec(function (err, docs1) {
							//console.log('Total users ' + docs1.length);
							res.json(docs1);
						});
						
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		});
	});
	
	app.post('/setUserStatus', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						userData.userInfo.status = reqBody.userInfo.status;
						 userData.save(function(err, doc) {
							if(err || !doc) {
							  throw 'Error';
							} else {
							  res.json({status : "success"});
							}   
						});
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		});
	});
	
	app.post('/getProfileInfo', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, '-_id userInfo.firstName userInfo.lastName userInfo.aboutMe userInfo.profilePhoto images', function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						res.json(userData);
					}
					else{
						res.json( {error : {code : 3, desc : 'emailId does not exist.'}});
					}
			 }
		});
		
	});
	
	app.post('/setProfileInfo', function(req, res) {
		var reqBody = req.body;
		var hostname = req.headers.host
		//var datetime = new Date().toISOString().replace(/:/, '').replace(/\..+/, '');
		
		var imageDiscLocation = "public/profile_images/"+(reqBody.userInfo.emailId).replace(/\./, '_').replace(/\@/, '')+".jpeg";
		var imageLocation = "http://"+hostname+"/profile_images/"+(reqBody.userInfo.emailId).replace(/\./, '_').replace(/\@/, '')+".jpeg";
		var base64Data = reqBody.userInfo.profilePhoto.replace(/^data:image\/png;base64,/, "");
		require("fs").writeFile(imageDiscLocation, base64Data, 'base64', function(err) {
			if(err) {
				  res.json( {error : {code : 1, desc : 'Some technical error while uploading profile photo.'}});
			} else {
				User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
					if(err || !docs) {
						  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
						} else {
							if(docs.length > 0){
								var userData = docs[0];
								userData.userInfo.profilePhoto = imageLocation;
								userData.userInfo.aboutMe = reqBody.userInfo.aboutMe;
								 userData.save(function(err, doc) {
									if(err || !doc) {
									  throw 'Error';
									} else {
									  res.json({status : "success"});
									}   
								});
							}
							else{
								res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
							}
					 }
				});
			}
		});
		
	});
	
	app.post('/getUserInterest', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data.'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						var JSONText= '{ "interests" : '+JSON.stringify(userData.interests)+' }';
						res.json(JSON.parse(JSONText));
					}
					else{
						res.json( {error : {code : 3, desc : 'emailId does not exist.'}});
					}
			 }
		});
	});
	
	app.post('/setUserInterest', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
			} else {
				if(docs.length > 0){
					var userData = docs[0];
					/*
					//reqBody.userInfo.interests
					var newInterests = reqBody.userInfo.interests;
					
					for (i = 0; i < newInterests.length; i++) {
						var newInterest = newInterests[0];
						// check if interests exist in interests
						var interestExist = false;
						for (j = 0; j < userData.interests.length; j++) {
							var userInterest = userData.interests[j];
							//If YES iterate sub interest
							if(newInterest.name == userInterest.name){
								interestExist = true;
								var newSubinterests = newInterest.subIntrests;
								for (k = 0; k < newSubinterests.length; k++) {
									var newSubInterest = newSubinterests[k];
									// iterate incoming sub interest and check if that sub interest already exists
									var userSubInterests = userInterest.subIntrests;
									var subInterestExist = false;
									for (l = 0; l < userSubInterests.length; l++) {
										var userSubInterest = userSubInterests[l];
										if(userSubInterest == newSubInterest){
											subInterestExist = true;
										}
									}
									//If YES do nothing.
									//If No store it in DB
									if(!subInterestExist)
										userSubInterests.push(newSubInterest);
								}
								
							}
						}
						//if No Push interest as it is.
						if(!interestExist)
							userData.interests.push(newInterest);
						
					}*/
					userData.interests = reqBody.interests;
					userData.save(function(err, doc) {
						if(err || !doc) {
						  res.json( {error : {code : 2, desc : 'Error while saving the data.'}});
						} else {
						  res.json({status : "success"});
						}   
					});
				}
				else{
					res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
				}
			 }
		});
	
	});
	
	app.post('/getUserPaymentInfo', function(req, res) {
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data.'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
					//	var userTemp = new User();
					//	userTemp.account = userData.account;
					
					var JSONText= "{"+createJSONNode("account", JSON.stringify(userData.account), true,false)+"}"
						//var JSONText= '{ "account" : '+JSON.stringify(userData.account)+' }';
						res.json(JSON.parse(JSONText));
						//res.json(userTemp);
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		});
	});
	
	app.post('/setUserPaymentInfo', function(req, res) {
		
		var reqBody = req.body;
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data'}});
			} else {
				if(docs.length > 0){
					var userData = docs[0];
					userData.account = reqBody.account;
					userData.save(function(err, doc) {
						if(err || !doc) {
						  res.json( {error : {code : 2, desc : 'Error while saving the data.'}});
						} else {
						  res.json({status : "success"});
						}   
					});
				}
				else{
					res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
				}
			 }
		});
	});
	
	app.post('/signUp', function(req, res) {
		
		var reqBody = req.body;
		var userTemp = new User();
		var userObj = {userInfo            : {
							emailId : reqBody.userInfo.emailId,
							password	  : userTemp.generateHash(reqBody.userInfo.password),
							firstName	: reqBody.userInfo.firstName,
							lastName	: reqBody.userInfo.lastName,
							mobileNumber : reqBody.userInfo.mobileNumber,
							gender		: reqBody.userInfo.gender,
							longitude		: reqBody.userInfo.longitude,
							latitude : reqBody.userInfo.latitude
						}};
						
		var user = new User(userObj);
		User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			  if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while saving user.'}});
				} else {
					if(docs.length > 0)
						res.json( {error : {code : 2, desc : 'Email Id Already exist.'}});
					else{
						 user.save(function(err, doc) {
							if(err || !doc) {
							  throw 'Error';
							} else {
							  res.json({status : "success"});
							}   
						});
					}
			 }
		});
	
	});
	
	app.get('/signUp', function(req, res) {
		var query = getQueryParams(req, res);
		var userTemp = new User();
		var userObj = {userInfo            : {
							emailId     : query.emailId,
							password	  : userTemp.generateHash(query.password),
							firstName	: query.firstName,
							lastName	: query.lastName,
							mobileNumber : query.mobileNumber,
							gender		: query.gender,
							aboutMe		: query.aboutMe,
							profilePhoto : query.profilePhoto
						}};
		//http://localhost:5000/signUp?password=aa&emailId=aa@gmail.com&firstName=aa sharma&lastName=aa mehta&mobileNumber=1111&gender=male
		var user = new User(userObj);
		User.find({ 'userInfo.emailId': query.emailId }, function (err, docs) {
			  if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while saving user'}});
				} else {
					if(docs.length > 0)
						res.json( {error : {code : 2, desc : 'emailId Already exist.'}});
					else{
						 user.save(function(err, doc) {
							if(err || !doc) {
							  throw 'Error';
							} else {
							  res.json({status : "success"});
							}   
						});
					}
			 }
		});
    });
	
	//http://localhost:5000/authenticateUser?emailId=aa@gmail.com&password=aa
	app.get('/authenticateUser', function(req, res) {
	   var query = getQueryParams(req, res);
       User.find({ 'userInfo.emailId': query.emailId }, function (err, docs) {
			  if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data.'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						if(userData.validPassword(query.password))
							res.json({status : "success"});
						else
							res.json( {error : {code : 2, desc : 'Email Id or password are incorrect.'}});
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		});
    });
	
	app.post('/authenticateUser', function(req, res) {
	   var reqBody = req.body;
       User.find({ 'userInfo.emailId': reqBody.userInfo.emailId }, function (err, docs) {
			  if(err || !docs) {
				  res.json( {error : {code : 1, desc : 'Some technical error while geting user data.'}});
				} else {
					if(docs.length > 0){
						var userData = docs[0];
						if(userData.validPassword(reqBody.userInfo.password))
							res.json({status : "success"});
						else
							res.json( {error : {code : 2, desc : 'Email Id or password incorrect.'}});
					}
					else{
						res.json( {error : {code : 3, desc : 'Email Id does not exist.'}});
					}
			 }
		});
    });
	
	
};

function getQueryParams(req, res) {
		var url = require('url');
		var url_parts = url.parse(req.url, true);
		return url_parts.query;	
	}
	
// route middleware to make sure a user is logged in
function isLoggedIn(req, res, next) {

    // if user is authenticated in the session, carry on 
    if (req.isAuthenticated())
        return next();

    // if they aren't redirect them to the home page
    res.redirect('/');
}

