const Joi = require('joi');

const reportSchema = Joi.object({
  startDate:  Joi.string().isoDate().required(),
  endDate:    Joi.string().isoDate().required(),
  reportType: Joi.string().valid('invoice', 'statement', 'summary', 'receipt').default('invoice'),
  customer:   Joi.string().max(100).optional().allow(''),
});

function validate(req, res, next) {
  const { error, value } = reportSchema.validate(req.body);

  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  if (new Date(value.startDate) > new Date(value.endDate)) {
    return res.status(400).json({ error: 'startDate must be before endDate' });
  }

  req.body = value;
  next();
}

module.exports = { validate };
