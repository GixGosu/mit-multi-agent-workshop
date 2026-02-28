// ============================================================
// CLIPFINDER DAILY CONFIGURATION
// ============================================================
// Edit this section to control what the agent searches for.
// The workflow rotates through shows and prompt styles daily.
// ============================================================

const shows = [
  {
    name: "The Office",
    prompts: [
      "Find 5 short viral clips from The Office that are trending on TikTok right now. Focus on clips under 30 seconds that are being used as reaction videos or meme templates today.",
      "Find The Office clips that match current social media trends this week. Look for clips people are using for relatable work humor, awkward moments, or motivational parody content.",
      "Search for the most shared The Office clips on social media in the past 7 days. I want clips that are getting high engagement right now — not all-time classics, but what's actively circulating.",
      "Find 5 underrated The Office clips that would work well for viral content. Skip the obvious ones like Scott's Tots or Fire Drill — find hidden gems from side characters or lesser-known episodes.",
      "Find The Office clips that work as reaction videos for common situations: bad meetings, awkward emails, Monday mornings, Friday energy. Give me one clip per situation.",
      "Search for The Office cold open clips that are under 30 seconds and work as standalone content without any context needed.",
      "Find The Office talking head / confessional clips that work as commentary or reaction content. Short, punchy, quotable."
    ]
  },
  {
    name: "Parks and Recreation",
    prompts: [
      "Find 5 short viral clips from Parks and Recreation that are trending or highly shareable right now. Focus on Ron Swanson, Leslie Knope, and Andy Dwyer moments under 30 seconds.",
      "Find Parks and Rec clips that work for current social media trends — motivational content, work humor, food appreciation, or friendship moments.",
      "Search for the most engaged-with Parks and Rec clips on social media this week. What are people actively sharing and reposting?",
      "Find underrated Parks and Rec moments that would make great viral clips — skip Treat Yo Self and the obvious ones."
    ]
  },
  {
    name: "Brooklyn Nine-Nine",
    prompts: [
      "Find 5 short viral clips from Brooklyn Nine-Nine. Focus on Jake Peralta one-liners, Captain Holt deadpan moments, and Halloween heist scenes under 30 seconds.",
      "Find Brooklyn Nine-Nine clips trending on social media right now or clips that fit current viral formats.",
      "Search for Brooklyn Nine-Nine clips that work as universal reaction videos — for celebrations, confusion, disappointment, and hype moments."
    ]
  },
  {
    name: "It's Always Sunny in Philadelphia",
    prompts: [
      "Find 5 short viral clips from It's Always Sunny in Philadelphia. Focus on the most unhinged, quotable, and meme-worthy moments under 30 seconds.",
      "Find Always Sunny clips that are currently circulating on social media or that fit trending meme formats this week.",
      "Search for Always Sunny clips that work as reaction content — The Implication, Charlie's illiteracy, Frank being Frank, Dennis rating system moments."
    ]
  },
  {
    name: "Seinfeld",
    prompts: [
      "Find 5 short Seinfeld clips that are trending or highly shareable on social media right now. Focus on clips under 30 seconds that work without context.",
      "Find Seinfeld clips that fit current social media trends — everyday observations, social etiquette fails, workplace absurdity.",
      "Search for Seinfeld clips being used as reaction videos or meme templates on TikTok, Twitter, or Instagram this week."
    ]
  },
  {
    name: "Friends",
    prompts: [
      "Find 5 short Friends clips that are currently viral or highly shareable. Focus on iconic reaction moments, Ross meltdowns, Joey one-liners, and Chandler sarcasm under 30 seconds.",
      "Find Friends clips that match current social media trends this week. What Friends content is people actively posting and engaging with?",
      "Search for Friends clips that work as universal reaction content — for dating, roommate situations, food moments, and career struggles."
    ]
  }
];

// ============================================================
// ROTATION LOGIC — rotates show and prompt daily
// ============================================================

const today = new Date();
const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);

// Rotate through shows
const showIndex = dayOfYear % shows.length;
const show = shows[showIndex];

// Rotate through prompts for that show
const promptIndex = Math.floor(dayOfYear / shows.length) % show.prompts.length;
const prompt = show.prompts[promptIndex];

return [
  {
    json: {
      show: show.name,
      prompt: prompt,
      date: today.toISOString().split('T')[0],
      show_index: showIndex,
      prompt_index: promptIndex
    }
  }
];
