/*
Raw QR Example:

02.251046,1,MEYCIQChlx+IFXZIZn4/sMbffwQlpVHpPWmVhwWAPKEwIwxo+QIhAKYa8WeJNh0DmADy4aBnzs/mNXwanfLRkiaR3dPU/SJI.iitkidcard

Roll Number: 251046
*/

function extractRollNumber(qrString) {

    const match = qrString.match(/\d{6}/);

    if (!match) {
        return null;
    }

    return match[0];
}

function isRegistered(rollNumber) {
    const value = Number(rollNumber);

    return value >= 240001 &&
           value <= 260000;
}

module.exports = {
    extractRollNumber,
    isRegistered
};