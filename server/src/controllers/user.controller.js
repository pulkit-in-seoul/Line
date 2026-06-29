import User from "../models/user.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import sharp from "sharp";
import { getIO } from "../../socket.js";

export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ message: "User id is not found" });
    }
    const user = await User.findOne({ _id: userId });

    if (!user) {
      return res.status(400).json({ message: "User is not found" });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: `Get current user error${error}` });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId)
      .select("-password")
      .populate({
        path: "posts",
        options: { sort: { createdAt: -1 } },
        populate: [
          {
            path: "author",
            select: "username profileImage",
          },
          {
            path: "comments",
            options: { sort: { createdAt: -1 } },
            populate: {
              path: "author",
              select: "username profileImage",
            },
          },
        ],
      })
      .populate("followers", "username profileImage following followers")
      .populate("following", "username profileImage following followers");
    if (!user) {
      return res
        .status(500)
        .json({ message: "User is not exist", success: false });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: `Get Profile error : ${error}` });
  }
};

export const editProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { bio, gender, mobile, name } = req.body;
    const image = req.file;
    let imageUrl;
    if (image) {
      const optimizeImageBuffer = await sharp(image.buffer)
        .resize({ width: 800, height: 800, fit: "inside" })
        .toFormat("jpeg", { quality: 80 })
        .toBuffer();

      const fileUrl = `data:image/jpeg;base64,${optimizeImageBuffer.toString("base64")}`;

      imageUrl = await uploadOnCloudinary(fileUrl);
      if (!imageUrl) {
        return res
          .status(400)
          .json({ message: "Image upload failed", success: false });
      }
    }

    let user = await User.findById(userId).select("-password");
    if (!user) {
      return res
        .status(500)
        .json({ message: "User is not exist", success: false });
    }

    const updateFields = {};

    if (bio !== undefined) updateFields.bio = bio;
    if (gender !== undefined) updateFields.gender = gender;
    if (mobile !== undefined && mobile !== "undefined")
      updateFields.mobile = mobile;
    if (name !== undefined) updateFields.name = name;
    if (imageUrl) updateFields.profileImage = imageUrl;

    const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
      returnDocument: "after",
    });
    return res
      .status(200)
      .json({ message: "Profile updated", user: updatedUser, success: true });
  } catch (error) {
    return res.status(500).json({ message: `Edit Profile error : ${error}` });
  }
};

export const getSuggestedUsers = async (req, res) => {
  try {
    const userId = req.userId;

    const currentUser = await User.findById(userId).select("following");
    const excludedIds = [userId, ...currentUser.following];

    // Find users that YOUR followings also follow (friends of friends)
    const friendsOfFriends = await User.find({
      _id: { $in: currentUser.following }, // people you follow
    }).select("following");

    // Flatten & collect their followings
    const suggested = friendsOfFriends
      .flatMap((u) => u.following.map((id) => id.toString()))
      .filter((id) => !excludedIds.map((e) => e.toString()).includes(id));

    // Count frequency (more mutual connections = higher rank)
    const frequencyMap = suggested.reduce((acc, id) => {
      acc[id] = (acc[id] || 0) + 1;
      return acc;
    }, {});

    // Sort by most mutual connections
    const rankedIds = Object.entries(frequencyMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([id]) => id);

    // Fetch the actual user documents
    const suggestedUsers = await User.find({
      _id: { $in: rankedIds },
    }).select("-password");

    // Fallback: if not enough suggestions, fill with random users
    if (suggestedUsers.length < 5) {
      const randomUsers = await User.find({
        _id: { $nin: [...excludedIds, ...rankedIds] },
      })
        .select("-password")
        .limit(10 - suggestedUsers.length);

      return res.status(200).json({
        users: [...suggestedUsers, ...randomUsers],
        success: true,
      });
    }

    return res.status(200).json({ users: suggestedUsers, success: true });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Get suggested user error: ${error}` });
  }
};

export const followOrUnfollow = async (req, res) => {
  try {
    const follower = req.userId;
    const following = req.params.id;

    if (follower === following) {
      return res.status(400).json({
        message: "You can't follow yourself",
        success: false,
      });
    }

    const user = await User.findById(follower);
    const targetUser = await User.findById(following);

    if (!user || !targetUser) {
      return res.status(400).json({
        message: "User not found",
        success: false,
      });
    }

    // FIXED CHECK
    const isFollowing = user.following.includes(following);

    if (isFollowing) {
      await Promise.all([
        User.updateOne({ _id: follower }, { $pull: { following: following } }),
        User.updateOne({ _id: following }, { $pull: { followers: follower } }),
      ]);

      return res.status(200).json({
        message: "Unfollow successful",
        success: true,
      });
    }

    await Promise.all([
      User.updateOne({ _id: follower }, { $push: { following: following } }),
      User.updateOne({ _id: following }, { $push: { followers: follower } }),
    ]);

    return res.status(200).json({
      message: "Follow successful",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Follow or unfollow error: ${error.message}`,
    });
  }
};

export const searchUser = async (req, res) => {
  try {
    const { search } = req.query;
    if (!search) {
      return res.status(400).json({ message: "Search is required" });
    }
    const users = await User.find().select("username profileImage");

    const filterUsers = users.filter((user) =>
      user.username.toUpperCase().includes(search.toUpperCase()),
    );
    return res.status(200).json({ users: filterUsers });
  } catch (error) {
    return res.status(500).json({ message: `search user error : ${error}` });
  }
};
