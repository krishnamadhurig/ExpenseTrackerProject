const { Parser } = require("json2csv");


const generateCSV = (data) => {

  const fields = [
    "title",
    "amount",
    "category",
    "createdAt",
  ];

  const json2csv = new Parser({ fields });

  return json2csv.parse(data);
};

module.exports = generateCSV;