import { RekognitionClient, DetectLabelsCommand } from "@aws-sdk/client-rekognition";

const rek =new RekognitionClient({});

export const handler = async (event) => {

    const image = Buffer.from(event.body, "base64");

    const detect = await rek.send(new DetectLabelsCommand({
        Image: {Bytes: image },
        MaxLabels: 10,
        MinConfidence: 70,
    }));

    const labelsRaw = detect.Labels;
    let hasBirdLabel = false;

    for(const label of labelsRaw){
        if(label.Name === "Bird") hasBirdLabel = true;
        if(label.Parents.some(p => p.Name === "Bird")) hasBirdLabel = true;
    }

    const response = {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            isBird: hasBirdLabel,
            labels: labelsRaw
        }),
    };
    return response;
};
