const queue = []
let downloading = false

async function next(){

  if(queue.length === 0){

    downloading = false
    return

  }

  downloading = true

  const job = queue.shift()

  chrome.downloads.download({

    url: job.url,
    filename:
      "instagram/" +
      job.user +
      "/" +
      job.folder +
      "/" +
      Date.now() +
      "." +
      job.ext,

    saveAs:false

  }, () => {

    setTimeout(next, 1500)

  })

}

chrome.runtime.onMessage.addListener(msg => {

  if(msg.type === "download"){

    queue.push(msg)

    if(!downloading){

      next()

    }

  }

})