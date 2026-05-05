const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

exports.handler = async (event, context) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const body = JSON.parse(event.body);
    
    const response = await fetch('http://13.61.19.235:5678/webhook/fc028940-84fb-40a3-95e2-e7437566b8d7', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: body.question }),
    });

    const text = await response.text(); // نقرأ كـ text أول
    console.log("n8n raw response:", text); // نشوف شو راجع بالضبط
    console.log("status:", response.status);

    let data;
    try {
      data = JSON.parse(text);
    } catch(e) {
      data = { output: text };
    }

    return {
      statusCode: 200,
      headers: { 
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type"
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    console.log("catch error:", error.message);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to connect to n8n", details: error.message }),
    };
  }
};