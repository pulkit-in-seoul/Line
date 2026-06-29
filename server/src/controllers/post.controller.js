import User from "../models/user.model.js";
import Comment from "../models/comment.model.js";
import sharp from "sharp";
import Post from "../models/post.model.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import { getIO } from "../../socket.js";

export const addNewPost = async (req, res) => {
  try {
    const { caption } = req.body;
    const authorId = req.userId;
    const image = req.file;

    if (!image) {
      return res
        .status(400)
        .json({ message: "Image is required", success: false });
    }

    const optimizeImageBuffer = await sharp(image.buffer)
      .resize({ width: 800, height: 800, fit: "inside" })
      .toFormat("jpeg", { quality: 80 })
      .toBuffer();

    const fileUrl = `data:image/jpeg;base64,${optimizeImageBuffer.toString("base64")}`;

    const imageUrl = await uploadOnCloudinary(fileUrl);
    if (!imageUrl) {
      return res
        .status(500)
        .json({ message: "Image upload failed", success: false });
    }

    const post = await Post.create({
      caption,
      image: imageUrl,
      author: authorId,
    });

    await post.populate({ path: "author", select: "-password" });

    const io = getIO();
    io.emit("post-created", post);

    const user = await User.findById(authorId).select("-password");
    if (!user) {
      return res
        .status(404)
        .json({ message: "User does not exist", success: false });
    }

    user.posts.push(post._id);
    await user.save();

    return res
      .status(201)
      .json({ message: "New post added", post, success: true });
  } catch (error) {
    console.error("Add new post error:", error);
    return res.status(500).json({
      message: `Add new post error: ${error.message}`,
      success: false,
    });
  }
};

// export const addNewPost = async (req, res) => {
//   try {
//     const { caption } = req.body;
//     const authorId = req.userId;
//     const image = req.file;

//     if (!image) {
//       return res
//         .status(400)
//         .json({ message: "Image is required", success: false });
//     }

//     const optimizeImageBuffer = await sharp(image.buffer)
//       .resize({ width: 800, height: 800, fit: "inside" })
//       .toFormat("jpeg", { quality: 80 })
//       .toBuffer();

//     const fileUrl = `data:image/jpeg;base64,${optimizeImageBuffer.toString("base64")}`;

//     const imageUrl = await uploadOnCloudinary(fileUrl);
//     if (!imageUrl) {
//       return res
//         .status(500)
//         .json({ message: "Image upload failed", success: false });
//     }

//     const post = await Post.create({
//       caption,
//       image: imageUrl,
//       author: authorId,
//     });
//     await post.populate("author", "username profileImage");

//     const io = req.app.get("io");
//     if (io) {
//       io.emit("post-created", post);
//     }

//     const user = await User.findById(authorId).select("-password");
//     if (!user) {
//       return res
//         .status(404)
//         .json({ message: "User does not exist", success: false });
//     }

//     user.posts.push(post._id);

//     await user.save();
//     await post.populate({ path: "author", select: "-password" });

//     return res
//       .status(201)
//       .json({ message: "New post added", post, success: true });
//   } catch (error) {
//     console.error("Add new post error:", error);
//     return res.status(500).json({
//       message: `Add new post error: ${error.message}`,
//       success: false,
//     });
//   }
// };

export const getAllPost = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate({ path: "author", select: "username profileImage" })
      .populate({
        path: "comments",
        sort: { createdAt: -1 },
        populate: {
          path: "author",
          select: "username profileImage",
        },
      });
    return res.status(200).json({ posts, success: true });
  } catch (error) {
    return res.status(500).json({ message: `Get posts error : ${error}` });
  }
};

export const getUserPosts = async (req, res) => {
  try {
    const authorId = req.userId;
    const posts = await Post.find({ author: authorId })
      .sort({ createdAt: -1 })
      .populate({ path: "author", select: "username profileImage" })
      .populate({
        path: "comments",
        sort: { createdAt: -1 },
        populate: {
          path: "author",
          select: "username profileImage",
        },
      });
    return res.status(200).json({ posts, success: true });
  } catch (error) {
    return res.status(500).json({ message: `Get posts error : ${error}` });
  }
};

export const likePost = async (req, res) => {
  try {
    const userId = req.userId;
    const postId = req.params.id;
    const post = await Post.findById(postId);
    if (!post) {
      return res
        .status(400)
        .json({ message: "Post is not found", success: false });
    }

    await post.updateOne({ $addToSet: { likes: userId } });
    await post.save();

    return res.status(200).json({ message: "Post Liked", success: true });
  } catch (error) {
    return res.status(500).json({ message: `Likes error : ${error}` });
  }
};

export const disLikePost = async (req, res) => {
  try {
    const userId = req.userId;
    const postId = req.params.id;
    const post = await Post.findById(postId);
    if (!post) {
      return res
        .status(400)
        .json({ message: "Post is not found", success: false });
    }

    await post.updateOne({ $pull: { likes: userId } });
    await post.save();

    return res.status(200).json({ message: "Post disliked", success: true });
  } catch (error) {
    return res.status(500).json({ message: `Likes error : ${error}` });
  }
};

export const getMyLikes = async (req, res) => {
  try {
    const userId = req.userId;
    const likedPosts = await Post.find({
      likes: [userId],
    }).populate("likes");
    if (!likedPosts) {
      return res.status(500).json({ message: `No likes`, success: false });
    }
    return res.status(200).json(likedPosts);
  } catch (error) {
    return res.status(500).json({ message: `Get Likes error :${error}` });
  }
};

export const addComment = async (req, res) => {
  try {
    const userId = req.userId;
    const postId = req.params.id;
    const post = await Post.findById(postId);
    const { text } = req.body;
    if (!post) {
      return res
        .status(400)
        .json({ message: "Post not found", success: false });
    }

    if (!text) {
      return res
        .status(400)
        .json({ message: "comment is not required", success: false });
    }

    const comment = await Comment.create({
      text,
      post: postId,
      author: userId,
    });

    await comment.populate("author", "username profileImage");
    post.comments.push(comment._id);
    await post.save();

    return res
      .status(200)
      .json({ message: "Comment added", comment, success: true });
  } catch (error) {
    return res.status(500).json({ message: `comment error : ${error}` });
  }
};

export const getPostComments = async (req, res) => {
  try {
    const postId = req.params.id;
    const post = await Post.findById(postId);

    const comments = await Comment.find({ post: postId })
      .sort({ createdAt: -1 })
      .populate("author", "username profileImage");
    return res.status(200).json({ comments, success: true });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `Get post comments error : ${error}` });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const userId = req.userId;
    const commentId = req.params.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res
        .status(404)
        .json({ message: "Comment not found", success: false });
    }

    // Sirf comment ka author hi delete kar sake
    if (comment.author.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized", success: false });
    }

    // Post se bhi comment ka reference hatao
    await Post.findByIdAndUpdate(comment.post, {
      $pull: { comments: commentId },
    });

    await Comment.findByIdAndDelete(commentId);

    return res.status(200).json({ message: "Comment deleted", success: true });
  } catch (error) {
    return res.status(500).json({ message: `Delete comment error : ${error}` });
  }
};

export const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const authorId = req.userId;
    const post = await Post.findById(postId);
    if (!post) {
      return res
        .status(400)
        .json({ message: "Post is not found", success: false });
    }

    const io = getIO();
    io.emit("delete-post", postId);

    await Post.findByIdAndDelete(postId);

    const user = await User.findById(authorId);
    if (!user) {
      return res
        .status(400)
        .json({ message: "User is not found", success: false });
    }

    user.posts = user.posts.filter((post) => post.toString() != postId);

    await user.save();

    await Comment.deleteMany({ post: postId });
    return res.status(200).json({ message: "Post deleted", success: true });
  } catch (error) {
    return res.status(500).json({ message: `Delete post  error : ${error}` });
  }
};

export const bookmarkPost = async (req, res) => {
  try {
    const authorId = req.userId;
    const postId = req.params.id;
    const post = await Post.findById(postId);

    if (!post) {
      return res
        .status(400)
        .json({ message: "Post is not found", success: false });
    }

    let user = await User.findById(authorId);
    if (!user) {
      return res
        .status(400)
        .json({ message: "User is not found", success: false });
    }

    if (user.bookmarks.includes(post._id)) {
      await user.updateOne({ $pull: { bookmarks: post._id } });
      await user.save();
      return res.status(200).json({
        message: "Post removed form bookmarks",
        type: "unsaved",
        post,
        success: true,
      });
    } else {
      await user.updateOne({ $addToSet: { bookmarks: post._id } });
      await user.save();
      return res.status(200).json({
        message: "Post bookmarked ",
        type: "saved",
        success: true,
      });
    }
  } catch (error) {
    return res.status(500).json({ message: `Bookmark post  error : ${error}` });
  }
};
