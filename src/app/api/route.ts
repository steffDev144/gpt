import {NextRequest, NextResponse} from "next/server";

export async function POST(req: NextRequest) {
	const headers = req.headers;
	const data = await req.json();
	
	const auth = headers.get('authorization');
	let text = "Не получилось!"
	
	await postData('https://llm.api.cloud.yandex.net/foundationModels/v1/completion',
		{
			"modelUri": "gpt://b1gn0voek0ji1d0vofej/yandexgpt",
			"completionOptions": {
				"stream": false,
				"temperature": 0.6,
				"maxTokens": "2000",
				"reasoningOptions": {
					"mode": "DISABLED"
				}
			},
			"messages": [
				{
					"role": "user",
					"text": data.message
				}
			]
		},
		auth
	)
	.then(data => {
		data.result.alternatives.forEach((item: { message: { role: string; text: string; }; }) => {
			if(item.message.role === "assistant") {
				text = item.message.text;
			}
		})
	});
	
	return NextResponse.json(text);
}

async function postData(url = '', data = {}, auth: string | null) {
	// Аргументы по умолчанию для fetch.
	const response = await fetch(url, {
		method: 'POST', // *GET, POST, PUT, DELETE, etc.
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `${auth}`
		},
		body: JSON.stringify(data) // body data type must match "Content-Type" header
	});
	return response.json(); // parses JSON response into native JavaScript objects
}