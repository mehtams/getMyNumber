var mongoose = require('mongoose');
var paymentSchema = mongoose.Schema({
	payment : {
				amount : String,
				sharedAmount : String
			}
});

module.exports = mongoose.model('Payment', paymentSchema);