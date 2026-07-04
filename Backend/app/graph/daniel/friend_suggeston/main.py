from friendsuggetion import FriendSuggestion

def main():
    user=int(input('Enter User name:'))
    fs=FriendSuggestion(user=user)
    check=fs.check_user()
    if check==False:
        print('User not found')
        return
    friends=fs.new_friends()
    print(f'Suggested Friends:\n{friends}')

if __name__=='__main__':
    main()