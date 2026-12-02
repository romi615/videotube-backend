import mongoose from "mongoose";
import { Video } from "../models/video.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getChannelStats = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthorized request");
  }

  // 1. Get total subscribers count
  const totalSubscribers = await Subscription.countDocuments({
    channel: new mongoose.Types.ObjectId(userId),
  });

  // 2. Get total videos and total views using aggregation
  const videoStats = await Video.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $group: {
        _id: null,
        totalVideos: { $sum: 1 },
        totalViews: { $sum: "$views" },
      },
    },
  ]);

  const totalVideos = videoStats[0]?.totalVideos || 0;
  const totalViews = videoStats[0]?.totalViews || 0;

  // 3. Get total likes on all videos owned by the user
  const userVideos = await Video.find({ owner: userId }).select("_id");
  const videoIds = userVideos.map((video) => video._id);

  const totalLikes = await Like.countDocuments({
    video: { $in: videoIds },
  });

  // 4. Compile all stats into an object
  const channelStats = {
    totalSubscribers,
    totalVideos,
    totalViews,
    totalLikes,
  };

  return res
    .status(200)
    .json(
      new ApiResponse(200, channelStats, "Channel stats fetched successfully")
    );
});

const getChannelVideos = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;

  // 1. Validate channelId presence and format
  if (!channelId) {
    throw new ApiError(400, "Channel ID is missing");
  }

  if (!mongoose.Types.ObjectId.isValid(channelId)) {
    throw new ApiError(400, "Invalid Channel ID format");
  }

  const pipeline = [];

  // 2. Match videos belonging to the specified channel
  pipeline.push({
    $match: {
      owner: new mongoose.Types.ObjectId(channelId),
      isPublished: true,
    },
  });

  // 3. Dynamic sorting stage
  const sortCriteria = {};
  sortCriteria[sortBy] = sortType === "asc" ? 1 : -1;
  pipeline.push({
    $sort: sortCriteria,
  });

  // 4. Lookup owner details (joins User model for channel info)
  pipeline.push({
    $lookup: {
      from: "users",
      localField: "owner",
      foreignField: "_id",
      as: "owner",
      pipeline: [
        {
          $project: {
            username: 1,
            fullName: 1,
            avatar: 1,
          },
        },
      ],
    },
  });

  // Unpack the owner array into an object
  pipeline.push({
    $addFields: {
      owner: { $first: "$owner" },
    },
  });

  // 5. Pagination using mongoose-aggregate-paginate-v2
  const pageNumber = parseInt(page, 10);
  const limitNumber = parseInt(limit, 10);

  const videoAggregate = Video.aggregate(pipeline);

  const options = {
    page: pageNumber,
    limit: limitNumber,
  };

  const videos = await Video.aggregatePaginate(videoAggregate, options);

  return res
    .status(200)
    .json(new ApiResponse(200, videos, "Channel videos fetched successfully"));
});

export { getChannelStats, getChannelVideos };
