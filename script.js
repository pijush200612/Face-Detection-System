const video = document.getElementById('video');

// AI Model গুলো যে সার্ভারে রাখা আছে তার লিংক
const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';

// ১. প্রথমে Model গুলো লোড করা
Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL), // দ্রুত ফেস ডিটেক্ট করার জন্য
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL), // চোখ, নাক, মুখের পজিশন
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL), // মুখ চেনার জন্য
    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)  // হাসি, রাগ (Emotion) বোঝার জন্য
]).then(startVideo)
  .catch(err => console.error("Models failed to load: ", err));

// ২. ওয়েবক্যাম চালু করা
function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
        })
        .catch(err => {
            console.error("Webcam access denied or not found:", err);
            alert("Please allow webcam access to use this project.");
        });
}

// ৩. ভিডিও চালু হলে ডিটেকশন শুরু করা
video.addEventListener('play', () => {
    // ভিডিওর সাইজ অনুযায়ী একটি ক্যানভাস তৈরি করা
    const canvas = faceapi.createCanvasFromMedia(video);
    document.querySelector('.video-container').append(canvas);
    
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    // প্রতি ১০০ মিলিসেকেন্ড পর পর স্ক্যান করবে
    setInterval(async () => {
        // ফেস ডিটেক্ট করা
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();
            
        // ক্যানভাসের মাপে ডিটেকশন রেজাল্ট রিসাইজ করা
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        
        // আগের ফ্রেম ক্লিয়ার করা
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        
        // ক্যানভাসের ওপর বক্স, ল্যান্ডমার্ক এবং ইমোশন আঁকা
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
        faceapi.draw.drawFaceExpressions(canvas, resizedDetections);
    }, 100);
});