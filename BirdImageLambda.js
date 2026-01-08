import { RekognitionClient, DetectLabelsCommand } from "@aws-sdk/client-rekognition";

const rek = new RekognitionClient({});

export const handler = async (event) => {
    const imageBytes = Buffer.from(event.body || "", "base64");

    const detect = await rek.send(new DetectLabelsCommand({
        Image: { Bytes: imageBytes },
        MaxLabels: 10,
        MinConfidence: 70,
    }));

    const labelsRaw = detect.Labels || [];

    return json(200, {
        isBird: hasBirdLabel(labelsRaw),
        labels: labelsRaw.map(l => ({
            name: l.Name,
            confidence: Number(l.Confidence.toFixed(2)),
            parents: (l.Parents || []).map(p => p.Name),
        }))
    });
};

function hasBirdLabel(labels) {
    for (const l of labels) {
        if (l.Name === "Bird") return true;
        if ((l.Parents || []).some(p => p.Name === "Bird")) return true;
    }
    return false;
}

function json(statusCode, obj) {
    return {
        statusCode,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(obj),
    };
}
