document.addEventListener('DOMContentLoaded', function() {
  const composeForm = document.querySelector("#compose-form");
  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', () => compose_email());

  // By default, load the inbox
  load_mailbox('inbox');

  // listen for compose form submit
  document.querySelector("#compose-form").querySelector("#compose-submit").addEventListener("click", e => {

    // send email
    fetch('/emails', {
      method: 'POST',
      body: JSON.stringify({
          recipients: document.querySelector('#compose-recipients').value,
          subject: document.querySelector('#compose-subject').value,
          body: document.querySelector('#compose-body').value
      })
    })
    .then(() => {
      load_mailbox('sent');
    })
    .catch(error => {
      console.log(error);
    });
  });

});

function compose_email(recipients,subject,body) {

  

  // Show compose view and hide other views
  open_view("#compose-view");

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = recipients || '';
  document.querySelector('#compose-subject').value = subject || '';
  document.querySelector('#compose-body').value = body || '';
}

function open_view(id) {
  document.querySelectorAll(".view").forEach(div => {
    div.style.display = "none";
  })
  document.querySelector(id).style.display = "block";
}

function open_mail (id) {

  // fetch email
  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(email => {
    // hide other views
    open_view("#read-view");

    // fill read view
    document.querySelector("#read-subject").innerHTML = email.subject;
    document.querySelector("#read-sender").innerHTML = email.sender;
    document.querySelector("#read-recipients").innerHTML = email.recipients;
    document.querySelector("#read-body").innerHTML = email.body;
    document.querySelector("#read-time").innerHTML = email.timestamp;
    if (email.archived) 
    {
      document.querySelector("#archive-btn").innerHTML = "Unarchive";
    }
    else {
      document.querySelector("#archive-btn").innerHTML = "Archive";
    }

    // listen for reply button click
    document.querySelector('#reply-btn').addEventListener('click', () => {
      subject = email.subject.slice(0, 4) != "Re: " ? "Re: " + email.subject : email.subject;
      body = "On " + email.timestamp + " " + email.sender + " wrote:\n" + email.body;
      compose_email(email.sender, subject, body)
    });
    document.querySelector("#archive-btn").addEventListener("click", () => {
      // make email archive
      fetch(`/emails/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            archived: email.archived == false
        })
      })
      .then(() => {
        load_mailbox('inbox');
      })
    })
    // make email read
    fetch(`/emails/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
          read: true
      })
    })
  });
}

function load_mailbox(mailbox) {

  // clear mailbox
  document.querySelector("#emails-view").innerHTML = "";
  
  // make sure archive button not in sent mail
  if(mailbox == 'sent')
  {
    document.querySelector("#archive-btn").style.display = "none";
  }
  else {
    document.querySelector("#archive-btn").style.display = "block";
  }

  // Show the mailbox and hide other views
  open_view("#emails-view");

  // fetch emails
  fetch(`/emails/${mailbox.toString()}`)
  .then(res => res.json())
  .then(emails => {
    for (var i = 0; i < emails.length; ++i)
    {
      // create email
      var email = document.createElement('div');
      email.classList.add("email");
      email.dataset.id = emails[i].id;

      if (emails[i].read)
      {
        email.classList.add("email-read");
      }

      // sender info
      var sender = document.createElement('span');
      sender.innerHTML = emails[i].sender;
      email.appendChild(sender);
      
      // subject
      var subject = document.createElement('span');
      subject.innerHTML = emails[i].subject;
      subject.classList.add("subject");
      email.appendChild(subject);
      
      // timestamp
      var time = document.createElement('span');
      time.innerHTML = emails[i].timestamp;
      time.classList.add("time");
      email.appendChild(time);

      // add to mailbox
      document.querySelector("#emails-view").appendChild(email);
    }
    document.querySelectorAll(".email").forEach(email => {
      email.onclick = () => {
        open_mail(email.dataset.id);
      }
    })
  })


  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;
}