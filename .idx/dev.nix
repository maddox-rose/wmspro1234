{ pkgs, ... }: {
  idx.previews = {
    enable = true;
    previews = [
      {
        command = ["npm", "run", "dev", "--", "--host"];
        port = 5173;
        label = "Web App";
      },
      {
        command = ["npm", "run", "dev:mobile", "--", "--host"];
        port = 5174;
        label = "Mobile App";
      }
    ];
  };
}
