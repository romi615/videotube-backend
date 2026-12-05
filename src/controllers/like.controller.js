import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.model.js";
import { Video } from "../models/video.model.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId || !mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid or missing videoId");
  }

  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  const existingVideoLike = await Like.findOne({
    video: videoId,
    likedBy: userId,
  });

  if (existingVideoLike) {
    await Like.findByIdAndDelete(existingVideoLike._id);

    return res
      .status(200)
      .json(new ApiResponse(200, { liked: false }, "Unliked successfully"));
  } else {
    await Like.create({
      video: videoId,
      likedBy: userId,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, { liked: true }, "Liked successfully"));
  }
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;

  if (!commentId || !mongoose.Types.ObjectId.isValid(commentId)) {
    throw new ApiError(400, "Invalid or missing commentId");
  }

  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const existingCommentLike = await Like.findOne({
    comment: commentId,
    likedBy: userId,
  });

  if (existingCommentLike) {
    await Like.findByIdAndDelete(existingCommentLike._id);

    return res
      .status(200)
      .json(new ApiResponse(200, { liked: false }, "Unliked successfully"));
  } else {
    await Like.create({
      comment: commentId,
      likedBy: userId,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, { liked: true }, "Liked successfully"));
  }
});

const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;

  if (!tweetId || !mongoose.Types.ObjectId.isValid(tweetId)) {
    throw new ApiError(400, "Invalid or missing tweetId");
  }

  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  const tweet = await Tweet.findById(tweetId);
  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }

  const existingTweetLike = await Like.findOne({
    tweet: tweetId,
    likedBy: userId,
  });

  if (existingTweetLike) {
    await Like.findByIdAndDelete(existingTweetLike._id);

    return res
      .status(200)
      .json(new ApiResponse(200, { liked: false }, "Unliked successfully"));
  } else {
    await Like.create({
      tweet: tweetId,
      likedBy: userId,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, { liked: true }, "Liked successfully"));
  }
});

const getLikedVideos = asyncHandler(async (req, res) => {
  // 1. Find all like documents belonging to the logged-in user and populate the video details
  const likedVideos = await Like.find({ likedBy: req.user?._id }).populate({
    path: "video",
    populate: {
      path: "owner",
      select: "fullname username avatar",
    },
  });

  // 2. Return the fetched liked videos
  return res
    .status(200)
    .json(
      new ApiResponse(200, likedVideos, "Liked videos fetched successfully")
    );
});

export {
  toggleCommentLike,
  toggleTweetLike,
  toggleVideoLike,
  getLikedVideos,
  getLikedVideos,
};
