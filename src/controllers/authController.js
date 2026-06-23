const authService = require("../services/authServices");
const { registerSchema, loginSchema } = require("../validations/authValidation");

exports.register = async (req, res) => {
    try {
        const { error } = registerSchema.validate(req.body);
        if (error) return res.status(400).json({ error: error.details[0].message });

        const profile_image = req.file ? req.file.path : null;
        const data = await authService.register({ ...req.body, profile_image });

        res.status(201).json({ data, message: "User successfully registered" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { error } = loginSchema.validate(req.body);
        if (error) return res.status(400).json({ error: error.details[0].message });

        const data = await authService.login(req.body);
        res.status(200).json({ data, message: "User successfully logged in" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};


