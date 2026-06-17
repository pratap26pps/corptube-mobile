/**
 * Deep link mapping: web URLs → mobile routes
 * Scheme: corptube://
 */
export const linking = {
  prefixes: ["corptube://", "https://corptube.in", "https://www.corptube.in"],
  config: {
    screens: {
      index: "",
      "(auth)": {
        screens: {
          login: "authpage",
          "reset-password": "resetpassword",
          otp: "otp",
          signup: "authpage",
        },
      },
      "(tabs)": {
        screens: {
          home: {
            screens: {
              index: "home",
            },
          },
          learn: {
            screens: {
              index: "Skills/skillLists",
            },
          },
          events: {
            screens: {
              index: "events",
            },
          },
          network: {
            screens: {
              index: "searchpage/searchHere",
            },
          },
          profile: {
            screens: {
              index: "dashboard/:id",
            },
          },
        },
      },
      "post/[id]": "posts/:id",
      "chat/[userId]": "interact/:userId",
      "learn/course/[slug]": "courses/:slug/learn",
      "network/user/[id]": "dashboard/:id",
      "profile/settings": "Settings",
      "profile/saved": "dashboard/savedobject",
      "events/[slug]": "events/:slug",
      "agenda/dashboard": "agenda/dashboard",
      "agenda/[topic]": "agenda/:topic",
      notifications: "notifications",
    },
  },
};
