import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import getToken from "../utils/token.js";
import bcrypt from "bcryptjs";

export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Something is missing, please check",
        success: false,
      });
    }

    let user = await User.findOne({
      email,
    });

    if (user) {
      return res
        .status(400)
        .json({ message: "User is alerady exist", success: false });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    user = await User.create({
      username,
      email,
      password: hashPassword,
    });

    const token = await getToken(user._id);
    res.cookie("token", token, {
      secure: false,
      sameSite: "strict",
      httpOnly: true,
      maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
    });

    return res
      .status(200)
      .json({ message: "Account create successfully", user });
  } catch (error) {
    return res.status(500).json({ message: `Register error : ${error}` });
  }
};

export const login = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        message: "Something is missing, please check",
        success: false,
      });
    }
    let user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "User is not exist", success: false });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Password is incorrect", success: false });
    }

    const populatePost = await Promise.all(
      user?.posts?.map(async (postId) => {
        const post = await Post.findById(postId);
        if (post.author.equals(user._id)) {
          return post;
        }
        return null;
      }),
    );

    user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      profileImage: user.profileImage,
      bio: user.bio,
      followers: user.followers,
      following: user.following,
      posts: user.posts,
    };

    const token = await getToken(user._id);
    res.cookie("token", token, {
      secure: false,
      sameSite: "strict",
      httpOnly: true,
      maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
    });

    return res
      .status(200)
      .json({ message: `Welcome back ${identifier}`, success: true, user });
  } catch (error) {
    return res.status(500).json({ message: `Login error : ${error}` });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ message: "Log out successfully" });
  } catch (error) {
    return res.status(500).json({ message: `Logout error : ${error}` });
  }
};
